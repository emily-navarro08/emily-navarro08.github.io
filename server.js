const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Ruta para servir el archivo ingresar.html
app.get('/index.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Configuración de conexión a MySQL
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: 'MySQL123',
    database: 'sistemamatricula',
    multipleStatements: true
};

// Ruta de login
app.post('/api/login', async (req, res) => {
    const { correo, contrasena } = req.body;

    try {
        const connection = await mysql.createConnection(dbConfig);
        const [rows] = await connection.execute(
        `
        SELECT r.NombreRol AS rol
        FROM roles r
        INNER JOIN usuarios u ON u.ID_Rol = r.ID_Rol
        WHERE u.CorreoElectronico = ? AND u.Contraseña_Hash = ?
        `,
        [correo, contrasena]
        );
        await connection.end();

        if (rows.length === 0) {
            return res.status(401).json({ error: 'Credenciales incorrectas' });
        }

        const rol = rows[0].rol;
        res.json({ rol });
        console.log('Rol del usuario:', rol);
    } catch (err) {
        console.error('Error de servidor:', err);
        res.status(500).json({ error: 'Error en el servidor' });
    }
});

// Iniciar servidor
app.listen(3000, () => {
    console.log('Servidor corriendo en http://localhost:3000');
});
