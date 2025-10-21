package controllers

import (
	"log"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"

	"laundry-system/backend/config"
	"laundry-system/backend/models"
)

// OrderInput represents the expected JSON payload when creating an order.
type OrderInput struct {
	ServiceID     uint   `json:"service_id"`
	CustomerName  string `json:"customer_name"`
	CustomerPhone string `json:"customer_phone"`
	Quantity      int    `json:"quantity"`
	Notes         string `json:"notes"`
}

// GetOrders - List semua orders
func GetOrders(c *gin.Context) {
	var orders []models.Order

	if err := config.DB.Preload("User").Preload("Service").Order("created_at desc").Find(&orders).Error; err != nil {
		log.Println("❌ DB Error (GetOrders):", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil pesanan"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"orders": orders})
}

// GetOrder - Detail order by ID
func GetOrder(c *gin.Context) {
	id := c.Param("id")
	var order models.Order

	if err := config.DB.Preload("User").Preload("Service").First(&order, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Order tidak ditemukan"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"order": order})
}

// CreateOrder - Buat order baru
func CreateOrder(c *gin.Context) {
	var input OrderInput

	if err := c.ShouldBindJSON(&input); err != nil {
		log.Println("❌ JSON Bind Error:", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": "Input tidak valid", "debug": err.Error()})
		return
	}

	log.Printf("📥 Input dari frontend: %+v\n", input)

	// Ambil user_id dari JWT token
	userID, exists := c.Get("user_id")
	var uid uint
	if exists {
		switch id := userID.(type) {
		case uint:
			uid = id
		case float64:
			uid = uint(id)
		}
	} else {
		uid = 1 // default sementara
	}

	// Cek apakah service ada
	var service models.Service
	if err := config.DB.First(&service, input.ServiceID).Error; err != nil {
		log.Println("❌ Service tidak ditemukan:", input.ServiceID)
		c.JSON(http.StatusNotFound, gin.H{"error": "Service tidak ditemukan"})
		return
	}

	// Hitung total price (konversi Quantity ke float64)
	// Hitung total price
	totalPrice := float64(service.Price) * float64(input.Quantity)

	// Buat order baru
	order := models.Order{
		UserID:        uid,
		ServiceID:     input.ServiceID,
		CustomerName:  input.CustomerName,
		CustomerPhone: input.CustomerPhone,
		Quantity:      input.Quantity,
		TotalPrice:    totalPrice,
		Status:        "pending",
		Notes:         input.Notes,
		OrderDate:     time.Now(),
	}

	log.Printf("💾 Order yang akan disimpan: %+v\n", order)

	if err := config.DB.Create(&order).Error; err != nil {
		log.Println("❌ DB Error (CreateOrder):", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menambah pesanan", "debug": err.Error()})
		return
	}

	config.DB.Preload("User").Preload("Service").First(&order, order.ID)
	log.Println("✅ Order berhasil dibuat dengan ID:", order.ID)

	c.JSON(http.StatusCreated, gin.H{"message": "Pesanan berhasil ditambahkan", "order": order})
}

// UpdateOrder - Update order by ID
// UpdateOrder - Update order by ID
func UpdateOrder(c *gin.Context) {
	id := c.Param("id")
	var order models.Order

	if err := config.DB.First(&order, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Order tidak ditemukan"})
		return
	}

	var input models.OrderUpdateInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Update fields
	if input.CustomerName != "" {
		order.CustomerName = input.CustomerName
	}
	if input.CustomerPhone != "" {
		order.CustomerPhone = input.CustomerPhone
	}

	if input.Quantity > 0 {
		order.Quantity = input.Quantity
		// Recalculate total price (konversi Quantity ke float64)
		if order.ServiceID != 0 {
			var service models.Service
			if err := config.DB.First(&service, order.ServiceID).Error; err == nil {
				order.TotalPrice = float64(service.Price) * float64(order.Quantity)
			}
		}
	}
	if input.Status != "" {
		order.Status = input.Status
		if input.Status == "completed" {
			now := time.Now()
			order.CompletedAt = &now
		}
	}
	if input.Notes != "" {
		order.Notes = input.Notes
	}

	if err := config.DB.Save(&order).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal update order"})
		return
	}

	config.DB.Preload("User").Preload("Service").First(&order, order.ID)

	c.JSON(http.StatusOK, gin.H{"message": "Order berhasil diupdate", "order": order})
}

// DeleteOrder - Hapus order by ID
func DeleteOrder(c *gin.Context) {
	id := c.Param("id")
	var order models.Order

	if err := config.DB.First(&order, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Order tidak ditemukan"})
		return
	}

	if err := config.DB.Delete(&order).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menghapus order"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Order berhasil dihapus"})
}
