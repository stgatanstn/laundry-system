package controllers

import (
	"laundry-system/backend/config"
	"laundry-system/backend/models"
	"net/http"

	"github.com/gin-gonic/gin"
)

// GET /api/services
func GetServices(c *gin.Context) {
	var services []models.Service
	if err := config.DB.Find(&services).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal mengambil data layanan"})
		return
	}
	c.JSON(http.StatusOK, services)
}

// GET /api/services/:id
func GetService(c *gin.Context) {
	id := c.Param("id")
	var service models.Service
	if err := config.DB.First(&service, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Layanan tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, service)
}

// POST /api/services
func CreateService(c *gin.Context) {
	var input models.Service
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Input tidak valid"})
		return
	}
	if err := config.DB.Create(&input).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menambah layanan"})
		return
	}
	c.JSON(http.StatusCreated, input)
}

// PUT /api/services/:id
func UpdateService(c *gin.Context) {
	id := c.Param("id")
	var service models.Service
	if err := config.DB.First(&service, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Layanan tidak ditemukan"})
		return
	}

	var input models.Service
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Input tidak valid"})
		return
	}

	service.Name = input.Name
	service.Price = input.Price

	if err := config.DB.Save(&service).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal memperbarui layanan"})
		return
	}
	c.JSON(http.StatusOK, service)
}

// DELETE /api/services/:id
func DeleteService(c *gin.Context) {
	id := c.Param("id")
	if err := config.DB.Delete(&models.Service{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menghapus layanan"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Layanan berhasil dihapus"})
}
