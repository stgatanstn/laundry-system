package models

import "time"

type Service struct {
	ID           uint      `json:"id" gorm:"primaryKey"`
	Name         string    `json:"name" gorm:"not null"`
	Description  string    `json:"description"`
	Price        float64   `json:"price" gorm:"not null"`
	Unit         string    `json:"unit" gorm:"not null"`
	DurationDays int       `json:"duration_days" gorm:"default:3"`
	IsActive     bool      `json:"is_active" gorm:"default:true"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type ServiceInput struct {
	Name         string  `json:"name" binding:"required"`
	Description  string  `json:"description"`
	Price        float64 `json:"price" binding:"required,gt=0"`
	Unit         string  `json:"unit" binding:"required"`
	DurationDays int     `json:"duration_days" binding:"required,gt=0"`
	IsActive     *bool   `json:"is_active"`
}
