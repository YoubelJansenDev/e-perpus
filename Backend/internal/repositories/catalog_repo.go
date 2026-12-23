package repositories

import (
	"context"
	"encoding/json"
	"errors"
	"strings"

	"e-perpus/backend/internal/models"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

var (
	ErrBookNotFound = errors.New("buku tidak ditemukan")
	ErrRackNotFound = errors.New("rak tidak ditemukan")
	ErrISBNExists   = errors.New("ISBN sudah terdaftar di katalog")
)

type BookFilter struct {
	Query         string
	ThemeSlug     string
	OnlyAvailable bool
	Sort          string
	Page          int
	Limit         int
}

type CatalogRepository struct {
	pool *pgxpool.Pool
}

func NewCatalogRepository(pool *pgxpool.Pool) *CatalogRepository {
	return &CatalogRepository{pool: pool}
}

func (r *CatalogRepository) ListThemes(ctx context.Context) ([]models.Theme, error) {
	rows, err := r.pool.Query(ctx, `
		SELECT
			t.id, t.slug, t.name, t.description, t.icon_name,
			t.accent_bg_hex, t.accent_fg_hex,
			COALESCE((
				SELECT rk.code FROM racks rk
				WHERE rk.primary_theme_id = t.id
				ORDER BY rk.code ASC
				LIMIT 1
			), ''),
			(SELECT COUNT(*) FROM books b WHERE b.theme_id = t.id AND b.available_copies > 0)::int
		FROM themes t
		ORDER BY t.name ASC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var themes []models.Theme
	for rows.Next() {
		var t models.Theme
		if err := rows.Scan(
			&t.ID, &t.Slug, &t.Name, &t.Description, &t.IconName,
			&t.AccentBgHex, &t.AccentFgHex, &t.PrimaryRackCode, &t.BookCount,
		); err != nil {
			return nil, err
		}
		themes = append(themes, t)
	}
	if themes == nil {
		themes = []models.Theme{}
	}
	return themes, rows.Err()
}

func (r *CatalogRepository) ListBooks(ctx context.Context, filter BookFilter) ([]models.Book, int, error) {
	page := filter.Page
	if page < 1 {
		page = 1
	}
	limit := filter.Limit
	if limit < 1 || limit > 50 {
		limit = 12
	}
	offset := (page - 1) * limit

	searchPattern := "%" + strings.TrimSpace(filter.Query) + "%"
	themeSlug := strings.TrimSpace(filter.ThemeSlug)

	var total int
	err := r.pool.QueryRow(ctx, `
		SELECT COUNT(*)
		FROM books b
		JOIN themes t ON t.id = b.theme_id
		WHERE ($1::boolean = FALSE OR b.available_copies > 0)
		  AND ($2 = '' OR LOWER(t.slug) = LOWER($2))
		  AND (
		      $3 = '%%'
		      OR LOWER(b.title) LIKE LOWER($3)
		      OR LOWER(b.author) LIKE LOWER($3)
		      OR LOWER(t.name) LIKE LOWER($3)
		      OR LOWER(b.call_number) LIKE LOWER($3)
		  )
	`, filter.OnlyAvailable, themeSlug, searchPattern).Scan(&total)
	if err != nil {
		return nil, 0, err
	}

	// Strict allowlist for ORDER BY clause — never interpolate user strings
	orderBy := "b.title ASC"
	switch filter.Sort {
	case "newest":
		orderBy = "b.created_at DESC, b.title ASC"
	case "available":
		orderBy = "b.available_copies DESC, b.title ASC"
	case "title_desc":
		orderBy = "b.title DESC"
	}

	query := `
		SELECT
			b.id, b.title, b.author, b.isbn, b.call_number,
			b.theme_id, t.slug, t.name,
			b.rack_id, rk.code, rk.name, rk.floor,
			b.total_copies, b.available_copies,
			b.cover_code, b.cover_color_hex,
			b.created_at, b.updated_at
		FROM books b
		JOIN themes t ON t.id = b.theme_id
		JOIN racks rk ON rk.id = b.rack_id
		WHERE ($1::boolean = FALSE OR b.available_copies > 0)
		  AND ($2 = '' OR LOWER(t.slug) = LOWER($2))
		  AND (
		      $3 = '%%'
		      OR LOWER(b.title) LIKE LOWER($3)
		      OR LOWER(b.author) LIKE LOWER($3)
		      OR LOWER(t.name) LIKE LOWER($3)
		      OR LOWER(b.call_number) LIKE LOWER($3)
		  )
		ORDER BY ` + orderBy + `
		LIMIT $4 OFFSET $5
	`

	rows, err := r.pool.Query(ctx, query, filter.OnlyAvailable, themeSlug, searchPattern, limit, offset)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()

	var books []models.Book
	for rows.Next() {
		var b models.Book
		if err := rows.Scan(
			&b.ID, &b.Title, &b.Author, &b.ISBN, &b.CallNumber,
			&b.ThemeID, &b.ThemeSlug, &b.ThemeName,
			&b.RackID, &b.RackCode, &b.RackName, &b.RackFloor,
			&b.TotalCopies, &b.AvailableCopies,
			&b.CoverCode, &b.CoverColorHex,
			&b.CreatedAt, &b.UpdatedAt,
		); err != nil {
			return nil, 0, err
		}
		books = append(books, b)
	}
	if books == nil {
		books = []models.Book{}
	}
	return books, total, rows.Err()
}

func (r *CatalogRepository) GetBookByID(ctx context.Context, id string) (*models.Book, error) {
	var b models.Book
	err := r.pool.QueryRow(ctx, `
		SELECT
			b.id, b.title, b.author, b.isbn, b.call_number,
			b.theme_id, t.slug, t.name,
			b.rack_id, rk.code, rk.name, rk.floor,
			b.total_copies, b.available_copies,
			b.cover_code, b.cover_color_hex,
			b.created_at, b.updated_at
		FROM books b
		JOIN themes t ON t.id = b.theme_id
		JOIN racks rk ON rk.id = b.rack_id
		WHERE b.id = $1
		LIMIT 1
	`, id).Scan(
		&b.ID, &b.Title, &b.Author, &b.ISBN, &b.CallNumber,
		&b.ThemeID, &b.ThemeSlug, &b.ThemeName,
		&b.RackID, &b.RackCode, &b.RackName, &b.RackFloor,
		&b.TotalCopies, &b.AvailableCopies,
		&b.CoverCode, &b.CoverColorHex,
		&b.CreatedAt, &b.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrBookNotFound
		}
		return nil, err
	}
	return &b, nil
}

func (r *CatalogRepository) ListRacks(ctx context.Context) ([]models.Rack, error) {
	rows, err := r.pool.Query(ctx, `
		SELECT
			rk.id, rk.code, rk.name, rk.floor, rk.primary_theme_id,
			COALESCE(t.slug, ''), COALESCE(t.name, ''),
			rk.zone_label, rk.side_direction,
			rk.map_x, rk.map_y, rk.map_width, rk.map_height,
			rk.route_path_json, rk.directions_json
		FROM racks rk
		LEFT JOIN themes t ON t.id = rk.primary_theme_id
		ORDER BY rk.floor ASC, rk.code ASC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var racks []models.Rack
	for rows.Next() {
		rk, err := scanRack(rows)
		if err != nil {
			return nil, err
		}
		racks = append(racks, rk)
	}
	if racks == nil {
		racks = []models.Rack{}
	}
	return racks, rows.Err()
}

func (r *CatalogRepository) GetRackDetailByCode(ctx context.Context, code string) (*models.RackDetailResponse, error) {
	row := r.pool.QueryRow(ctx, `
		SELECT
			rk.id, rk.code, rk.name, rk.floor, rk.primary_theme_id,
			COALESCE(t.slug, ''), COALESCE(t.name, ''),
			rk.zone_label, rk.side_direction,
			rk.map_x, rk.map_y, rk.map_width, rk.map_height,
			rk.route_path_json, rk.directions_json
		FROM racks rk
		LEFT JOIN themes t ON t.id = rk.primary_theme_id
		WHERE LOWER(rk.code) = LOWER(TRIM($1))
		LIMIT 1
	`, code)

	target, err := scanRack(row)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrRackNotFound
		}
		return nil, err
	}

	floorRows, err := r.pool.Query(ctx, `
		SELECT
			rk.id, rk.code, rk.name, rk.floor, rk.primary_theme_id,
			COALESCE(t.slug, ''), COALESCE(t.name, ''),
			rk.zone_label, rk.side_direction,
			rk.map_x, rk.map_y, rk.map_width, rk.map_height,
			rk.route_path_json, rk.directions_json
		FROM racks rk
		LEFT JOIN themes t ON t.id = rk.primary_theme_id
		WHERE rk.floor = $1
		ORDER BY rk.code ASC
	`, target.Floor)
	if err != nil {
		return nil, err
	}
	defer floorRows.Close()

	var floorRacks []models.Rack
	for floorRows.Next() {
		rk, err := scanRack(floorRows)
		if err != nil {
			return nil, err
		}
		floorRacks = append(floorRacks, rk)
	}
	if err := floorRows.Err(); err != nil {
		return nil, err
	}

	return &models.RackDetailResponse{
		Rack:       target,
		FloorRacks: floorRacks,
	}, nil
}

func (r *CatalogRepository) CreateBook(ctx context.Context, req models.CreateBookRequest, createdBy string) (*models.Book, error) {
	var isbn *string
	if clean := strings.TrimSpace(req.ISBN); clean != "" {
		isbn = &clean
	}
	coverColor := strings.TrimSpace(req.CoverColorHex)
	if coverColor == "" {
		coverColor = "#263F86"
	}

	var id string
	err := r.pool.QueryRow(ctx, `
		INSERT INTO books (
			title, author, isbn, call_number, theme_id, rack_id,
			total_copies, available_copies, cover_code, cover_color_hex, created_by
		)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8, $9, $10)
		RETURNING id
	`,
		strings.TrimSpace(req.Title),
		strings.TrimSpace(req.Author),
		isbn,
		strings.TrimSpace(req.CallNumber),
		req.ThemeID,
		req.RackID,
		req.TotalCopies,
		strings.TrimSpace(req.CoverCode),
		coverColor,
		createdBy,
	).Scan(&id)
	if err != nil {
		var pgErr *pgconn.PgError
		if errors.As(err, &pgErr) && pgErr.Code == "23505" {
			return nil, ErrISBNExists
		}
		return nil, err
	}

	return r.GetBookByID(ctx, id)
}

type scanner interface {
	Scan(dest ...any) error
}

func scanRack(s scanner) (models.Rack, error) {
	var rk models.Rack
	var routeRaw []byte
	var dirRaw []byte
	err := s.Scan(
		&rk.ID, &rk.Code, &rk.Name, &rk.Floor, &rk.PrimaryThemeID,
		&rk.ThemeSlug, &rk.ThemeName,
		&rk.ZoneLabel, &rk.SideDirection,
		&rk.MapX, &rk.MapY, &rk.MapWidth, &rk.MapHeight,
		&routeRaw, &dirRaw,
	)
	if err != nil {
		return rk, err
	}
	if len(routeRaw) > 0 {
		_ = json.Unmarshal(routeRaw, &rk.RoutePath)
	}
	if rk.RoutePath == nil {
		rk.RoutePath = []models.RoutePoint{}
	}
	if len(dirRaw) > 0 {
		_ = json.Unmarshal(dirRaw, &rk.Directions)
	}
	if rk.Directions == nil {
		rk.Directions = []models.DirectionStep{}
	}
	return rk, nil
}
