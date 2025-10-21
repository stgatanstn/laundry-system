package config

import (
	"fmt"
	"log"
	"os"

	"laundry-system/backend/models"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var DB *gorm.DB

func ConnectDB() {
	dsn := os.Getenv("DB_URL")
	if dsn == "" {
		dsn = "host=localhost user=postgres password=231107 dbname=laundry_db port=5432 sslmode=disable"
	}

	database, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatal("Gagal konek database: ", err)
	}

	// Migrasi model
	database.AutoMigrate(&models.User{}, &models.Service{}, &models.Order{})

	DB = database
	fmt.Println("✅ Database connected successfully!")
}
