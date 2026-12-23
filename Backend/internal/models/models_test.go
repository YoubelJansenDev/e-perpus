package models

import "testing"

func TestComputeLoanStatus(t *testing.T) {
	tests := []struct {
		name          string
		status        string
		daysRemaining int
		want          string
	}{
		{"returned overrides days", "returned", -5, "returned"},
		{"overdue when negative", "active", -1, "overdue"},
		{"due soon on due day", "active", 0, "due_soon"},
		{"due soon at 1 day", "active", 1, "due_soon"},
		{"due soon at 3 days", "active", 3, "due_soon"},
		{"on track at 4 days", "active", 4, "on_track"},
		{"on track at 7 days", "active", 7, "on_track"},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got := ComputeLoanStatus(tc.status, tc.daysRemaining)
			if got != tc.want {
				t.Fatalf("ComputeLoanStatus(%q, %d) = %q, want %q", tc.status, tc.daysRemaining, got, tc.want)
			}
		})
	}
}
