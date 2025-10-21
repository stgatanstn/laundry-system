package main

import (
	database "laundry-system/backend/config"
	"laundry-system/backend/routes"
)

func main() {
	database.ConnectDB()
	r := routes.SetupRouter()
	r.Run(":8081") // jalan di port 8081
}
