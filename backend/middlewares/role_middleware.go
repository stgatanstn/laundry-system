package middlewares

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

// RequireRole membatasi akses berdasarkan role user
func RequireRole(allowedRoles ...string) gin.HandlerFunc {
	return func(c *gin.Context) {
		roleValue, exists := c.Get("role")
		if !exists {
			c.JSON(http.StatusForbidden, gin.H{"error": "Role tidak ditemukan dalam token"})
			c.Abort()
			return
		}

		userRole, ok := roleValue.(string)
		if !ok {
			c.JSON(http.StatusForbidden, gin.H{"error": "Role tidak valid"})
			c.Abort()
			return
		}

		// Cek apakah role user diizinkan
		for _, allowed := range allowedRoles {
			if userRole == allowed {
				c.Next()
				return
			}
		}

		// Kalau tidak diizinkan
		c.JSON(http.StatusForbidden, gin.H{"error": "Akses ditolak untuk role ini"})
		c.Abort()
	}
}
