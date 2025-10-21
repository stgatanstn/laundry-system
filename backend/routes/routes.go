package routes

import (
	"laundry-system/backend/controllers"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func SetupRouter() *gin.Engine {
	r := gin.Default()

	// ✅ Aktifkan CORS agar frontend bisa akses backend
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:5173"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	api := r.Group("/api")
	{
		// 🧩 Auth
		api.POST("/register", controllers.RegisterUtils)
		api.POST("/login", controllers.LoginUtils)
		api.GET("/profile", controllers.GetProfileUtils)

		// 🧺 Services
		api.GET("/services", controllers.GetServices)
		api.GET("/services/:id", controllers.GetService)
		api.POST("/services", controllers.CreateService)
		api.PUT("/services/:id", controllers.UpdateService)
		api.DELETE("/services/:id", controllers.DeleteService)

		// 🧾 Orders (kalau belum ada file controller orders, nanti bisa aku bantu buatkan)
		api.GET("/orders", controllers.GetOrders)
		api.POST("/orders", controllers.CreateOrder)
	}

	return r
}
