package lib

import "golang.org/x/crypto/bcrypt"

// HashPassword returns the bcrypt hash of the given password.
// Caller should store the returned hashed password (string) where needed.
func HashPassword(password string) (string, error) {
	hashed, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return "", err
	}
	return string(hashed), nil
}

// CheckPassword compares a bcrypt hashed password with its possible plaintext equivalent.
// Returns nil on success, or an error on mismatch.
func CheckPassword(hashedPassword, password string) error {
	return bcrypt.CompareHashAndPassword([]byte(hashedPassword), []byte(password))
}
