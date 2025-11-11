require('dotenv').config()
const express = require('express')
const cors = require('cors')
const { swaggerUi, specs } = require('./swagger')
const app = express()

const port = 3000
app.use(cors())
app.use(express.json())

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs))

const authRouter = require('./routes/auth.routes')
const roomsRouter = require('./routes/rooms.routes')
const clientsRouter = require('./routes/clients.routes')
const usersRouter = require('./routes/users.routes')
const reservationsRouter = require('./routes/reservations.routes')

app.use('/auth', authRouter)
app.use('/rooms', roomsRouter)
app.use('/clients', clientsRouter)
app.use('/users', usersRouter)
app.use('/reservations', reservationsRouter)

app.listen(port, () => {
  console.log(`servidor corriendo en localhost:${port}`)
})
