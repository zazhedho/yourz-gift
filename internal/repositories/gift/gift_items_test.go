package repositorygift

import (
	"context"
	"strings"
	"testing"

	"github.com/DATA-DOG/go-sqlmock"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

// itemsQuery runs GetItemsByList against sqlmock and returns the SQL it sent.
func itemsQuery(t *testing.T, includeArchived, includeInactive bool) string {
	t.Helper()
	var sent string
	sqlDB, mock, err := sqlmock.New(sqlmock.QueryMatcherOption(sqlmock.QueryMatcherFunc(func(_, actual string) error {
		sent = actual
		return nil
	})))
	if err != nil {
		t.Fatalf("sqlmock: %v", err)
	}
	t.Cleanup(func() { _ = sqlDB.Close() })
	mock.ExpectQuery("").WillReturnRows(sqlmock.NewRows([]string{"id"}))
	db, err := gorm.Open(postgres.New(postgres.Config{Conn: sqlDB, PreferSimpleProtocol: true}), &gorm.Config{SkipDefaultTransaction: true})
	if err != nil {
		t.Fatalf("open gorm: %v", err)
	}
	if _, err := NewGiftItemRepo(db).GetItemsByList(context.Background(), "list-1", includeArchived, includeInactive); err != nil {
		t.Fatalf("GetItemsByList: %v", err)
	}
	return sent
}

func TestGetItemsByListOwnerViewIncludesInactiveItems(t *testing.T) {
	if q := itemsQuery(t, false, true); strings.Contains(q, "is_active") {
		t.Fatalf("owner query filters is_active: %s", q)
	}
}

func TestGetItemsByListGuestViewHidesInactiveAndArchived(t *testing.T) {
	q := itemsQuery(t, false, false)
	if !strings.Contains(q, "is_active") || !strings.Contains(q, "is_archived") {
		t.Fatalf("guest query must filter is_active and is_archived: %s", q)
	}
}
