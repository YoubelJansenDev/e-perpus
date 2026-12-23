package repositories

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"e-perpus/backend/internal/models"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

var (
	ErrUserNotFound = errors.New("pengguna tidak ditemukan")
	ErrNameExists   = errors.New("nama lengkap sudah terdaftar")
)

type UserRepository struct {
	pool *pgxpool.Pool
}

func NewUserRepository(pool *pgxpool.Pool) *UserRepository {
	return &UserRepository{pool: pool}
}

func (r *UserRepository) CreateVisitor(ctx context.Context, fullName, passwordHash string) (*models.User, error) {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer func() { _ = tx.Rollback(ctx) }()

	var seq int64
	if err := tx.QueryRow(ctx, `SELECT nextval('member_code_seq')`).Scan(&seq); err != nil {
		return nil, err
	}
	memberCode := fmt.Sprintf("ANG-%05d", seq)
	nfcUID := fmt.Sprintf("NFC-%s", memberCode)

	var u models.User
	err = tx.QueryRow(ctx, `
		INSERT INTO users (member_code, full_name, password_hash, nfc_card_uid, role, is_active)
		VALUES ($1, $2, $3, $4, 'visitor', TRUE)
		RETURNING id, member_code, full_name, email, password_hash, nfc_card_uid, role, is_active, created_at, updated_at
	`, memberCode, strings.TrimSpace(fullName), passwordHash, nfcUID).Scan(
		&u.ID, &u.MemberCode, &u.FullName, &u.Email, &u.PasswordHash,
		&u.NFCCardUID, &u.Role, &u.IsActive, &u.CreatedAt, &u.UpdatedAt,
	)
	if err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == "23505" {
			return nil, ErrNameExists
		}
		return nil, err
	}

	if _, err := tx.Exec(ctx, `
		INSERT INTO visits (user_id, check_in_method)
		VALUES ($1, 'register')
	`, u.ID); err != nil {
		return nil, err
	}

	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return &u, nil
}

func (r *UserRepository) FindByFullName(ctx context.Context, fullName string) (*models.User, error) {
	return r.scanOne(ctx, `
		SELECT id, member_code, full_name, email, password_hash, nfc_card_uid, role, is_active, created_at, updated_at
		FROM users
		WHERE LOWER(TRIM(full_name)) = LOWER(TRIM($1))
		  AND is_active = TRUE
		LIMIT 1
	`, fullName)
}

func (r *UserRepository) FindByEmail(ctx context.Context, email string) (*models.User, error) {
	return r.scanOne(ctx, `
		SELECT id, member_code, full_name, email, password_hash, nfc_card_uid, role, is_active, created_at, updated_at
		FROM users
		WHERE LOWER(email) = LOWER(TRIM($1))
		  AND is_active = TRUE
		LIMIT 1
	`, email)
}

func (r *UserRepository) FindByID(ctx context.Context, id string) (*models.User, error) {
	return r.scanOne(ctx, `
		SELECT id, member_code, full_name, email, password_hash, nfc_card_uid, role, is_active, created_at, updated_at
		FROM users
		WHERE id = $1 AND is_active = TRUE
		LIMIT 1
	`, id)
}

func (r *UserRepository) FindByNFCUID(ctx context.Context, uid string) (*models.User, error) {
	return r.scanOne(ctx, `
		SELECT id, member_code, full_name, email, password_hash, nfc_card_uid, role, is_active, created_at, updated_at
		FROM users
		WHERE nfc_card_uid = $1
		  AND role = 'visitor'
		  AND is_active = TRUE
		LIMIT 1
	`, strings.TrimSpace(uid))
}

func (r *UserRepository) FindLatestActiveVisitorWithNFC(ctx context.Context) (*models.User, error) {
	return r.scanOne(ctx, `
		SELECT u.id, u.member_code, u.full_name, u.email, u.password_hash, u.nfc_card_uid, u.role, u.is_active, u.created_at, u.updated_at
		FROM users u
		WHERE u.role = 'visitor'
		  AND u.is_active = TRUE
		  AND u.nfc_card_uid IS NOT NULL
		ORDER BY u.updated_at DESC, u.created_at DESC
		LIMIT 1
	`)
}

func (r *UserRepository) RecordVisit(ctx context.Context, userID, method string) error {
	_, err := r.pool.Exec(ctx, `
		INSERT INTO visits (user_id, check_in_method)
		VALUES ($1, $2)
	`, userID, method)
	return err
}

func (r *UserRepository) CountVisits(ctx context.Context, userID string) (int, error) {
	var count int
	err := r.pool.QueryRow(ctx, `SELECT COUNT(*) FROM visits WHERE user_id = $1`, userID).Scan(&count)
	return count, err
}

func (r *UserRepository) SearchVisitors(ctx context.Context, q string, limit int) ([]models.MemberSummary, error) {
	if limit <= 0 || limit > 30 {
		limit = 15
	}
	pattern := "%" + strings.TrimSpace(q) + "%"
	rows, err := r.pool.Query(ctx, `
		SELECT id, COALESCE(member_code, ''), full_name, COALESCE(email, '')
		FROM users
		WHERE role = 'visitor'
		  AND is_active = TRUE
		  AND (
		      $1 = '%%'
		      OR LOWER(full_name) LIKE LOWER($1)
		      OR LOWER(COALESCE(member_code, '')) LIKE LOWER($1)
		  )
		ORDER BY full_name ASC
		LIMIT $2
	`, pattern, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var result []models.MemberSummary
	for rows.Next() {
		var m models.MemberSummary
		if err := rows.Scan(&m.ID, &m.MemberCode, &m.FullName, &m.Email); err != nil {
			return nil, err
		}
		result = append(result, m)
	}
	if result == nil {
		result = []models.MemberSummary{}
	}
	return result, rows.Err()
}

func (r *UserRepository) scanOne(ctx context.Context, query string, args ...any) (*models.User, error) {
	var u models.User
	err := r.pool.QueryRow(ctx, query, args...).Scan(
		&u.ID, &u.MemberCode, &u.FullName, &u.Email, &u.PasswordHash,
		&u.NFCCardUID, &u.Role, &u.IsActive, &u.CreatedAt, &u.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrUserNotFound
		}
		return nil, err
	}
	return &u, nil
}
