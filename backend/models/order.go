package models

import (
	"time"
)

type Order struct {
	ID            uint       `json:"id" gorm:"primaryKey"`
	UserID        uint       `json:"user_id"`
	ServiceID     uint       `json:"service_id"`
	CustomerName  string     `json:"customer_name"`
	CustomerPhone string     `json:"customer_phone"`
	Quantity      int        `json:"quantity"`
	TotalPrice    float64    `json:"total_price"`
	Status        string     `json:"status" gorm:"default:'pending'"`
	Notes         string     `json:"notes"`
	OrderDate     time.Time  `json:"order_date" gorm:"autoCreateTime"`
	CompletedAt   *time.Time `json:"completed_at"`

	User    User    `json:"user" gorm:"foreignKey:UserID"`
	Service Service `json:"service" gorm:"foreignKey:ServiceID"`
}

// Struktur untuk update order
type OrderUpdateInput struct {
	ServiceID     uint   `json:"service_id"`
	CustomerName  string `json:"customer_name"`
	CustomerPhone string `json:"customer_phone"`
	Quantity      int    `json:"quantity"`
	Status        string `json:"status"`
	Notes         string `json:"notes"`
}
