package controllers

import (
	"net/http"
	"strconv"

	"onefit/backend/models"

	"github.com/gin-gonic/gin"
)

// currentUser returns the user AuthMiddleware stored in the context. If it is
// missing, it writes 500 and returns false; the handler should just return.
func currentUser(c *gin.Context) (*models.User, bool) {
	value, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "user not found in context"})
		return nil, false
	}

	user, ok := value.(*models.User)
	if !ok {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "invalid user type in context"})
		return nil, false
	}

	return user, true
}

// uintParam parses the path parameter name as an ID. If it is not a valid
// 32-bit unsigned integer, it writes 400 with invalidMsg and returns false.
func uintParam(c *gin.Context, name, invalidMsg string) (uint, bool) {
	id, err := strconv.ParseUint(c.Param(name), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": invalidMsg})
		return 0, false
	}
	return uint(id), true
}
