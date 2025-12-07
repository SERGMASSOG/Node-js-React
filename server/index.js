/// get-obtener
// post-ingresar
// put-actualizar
// delete-eliminar

const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

// Rutas para obtener todos los empleados
app.get('/empleados', (req, res) => {
    const sql = 'SELECT * FROM empleados';
    db.query(sql, (err, rows) => {
        if (err) {
            console.log(err);
            res.status(500).send('Error al obtener los empleados');
        } else {
            res.json(rows);
        }
    });
});

// Ruta para ingresar un nuevo empleado
app.post('/empleados', (req, res) => {
    const { nombre, edad, pais, cargo, anios, salario, correo, telefono } = req.body;
    const sql = 'INSERT INTO empleados (nombre, edad, pais, cargo, anios, salario, correo, telefono) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
    db.query(sql, [nombre, edad, pais, cargo, anios, salario, correo, telefono], (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json('Error al guardar el empleado');
        } 
        return res.json({message: 'Empleado ingresado correctamente',
            id: result.insertId,
            nombre,
            edad,
            pais,
            cargo,
            anios,
            salario,
            correo,
            telefono,
        });
    });
});

// Ruta para actualizar un empleado existente
app.put('/empleados/:id', (req, res) => {
    const { id } = req.params;
    const { nombre, edad, pais, cargo, anios, salario, correo, telefono } = req.body;
    const sql = 'UPDATE empleados SET nombre = ?, edad = ?, pais = ?, cargo = ?, anios = ?  salario = ?, correo = ?, telefono = ? WHERE id = ?';
    db.query(sql, [nombre, edad, pais, cargo, anios, salario, correo, telefono, id], (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json('Error al actualizar el empleado');
        } 
        return res.json({message: 'Empleado actualizado correctamente',
            id,
            nombre,
            edad,
            pais,
            cargo,
            anios,
            salario,
            correo,
            telefono,
        });
    });
});

// Ruta para eliminar un empleado
app.delete('/empleados/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM empleados WHERE id = ?';
    db.query(sql, [id], (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json('Error al eliminar el empleado');
        } 
        return res.json({message: 'Empleado eliminado correctamente'});
    });
});

app.listen(3001, () => {
    console.log('Servidor del backend corriendo en el puerto 3001');
});
