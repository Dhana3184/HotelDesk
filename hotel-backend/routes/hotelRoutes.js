
const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const upload = require("../config/multer");

// POST - Add a new hotel

 // POST - Add a new hotel with image upload
router.post("/", upload.single("image"), async (req, res) => {
    try {
        const {
            title,
            description,
            latitude,
            longitude,
            price
        } = req.body;

        // Validate required fields
        if (
            !title ||
            !description ||
            latitude === undefined ||
            longitude === undefined ||
            price === undefined
        ) {
            return res.status(400).json({
                message: "Please provide all required hotel details"
            });
        }

        // Get uploaded image path
        const image = req.file
            ? `/uploads/${req.file.filename}`
            : null;

        const result = await pool.query(
            `INSERT INTO hotels
            (title, description, latitude, longitude, price, image)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [title, description, latitude, longitude, price, image]
        );

        res.status(201).json({
            message: "Hotel added successfully",
            hotel: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Failed to add hotel"
        });
    }
});

// GET - Retrieve all hotels

// GET - Retrieve hotels with search, price filter and pagination
router.get("/", async (req, res) => {
    try {
        const {
            search,
            minPrice,
            maxPrice,
            limit = 3,
            offset = 0
        } = req.query;

        let query = "SELECT * FROM hotels WHERE 1=1";
        let countQuery = "SELECT COUNT(*) FROM hotels WHERE 1=1";

        const values = [];
        const countValues = [];

        // Search hotels by title
        if (search) {
            values.push(`%${search}%`);
            countValues.push(`%${search}%`);

            query += ` AND title ILIKE $${values.length}`;
            countQuery += ` AND title ILIKE $${countValues.length}`;
        }

        // Minimum price filter
        if (minPrice !== undefined && minPrice !== "") {
            values.push(minPrice);
            countValues.push(minPrice);

            query += ` AND price >= $${values.length}`;
            countQuery += ` AND price >= $${countValues.length}`;
        }

        // Maximum price filter
        if (maxPrice !== undefined && maxPrice !== "") {
            values.push(maxPrice);
            countValues.push(maxPrice);

            query += ` AND price <= $${values.length}`;
            countQuery += ` AND price <= $${countValues.length}`;
        }

        // Get total number of matching hotels
        const countResult = await pool.query(countQuery, countValues);

        // Pagination
        values.push(limit);
        query += ` ORDER BY id ASC LIMIT $${values.length}`;

        values.push(offset);
        query += ` OFFSET $${values.length}`;

        const result = await pool.query(query, values);

        res.status(200).json({
            message: "Hotels retrieved successfully",
            totalHotels: Number(countResult.rows[0].count),
            hotels: result.rows
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to retrieve hotels"
        });
    }
});


// PUT - Update an existing hotel

router.put("/:id", upload.single("image"), async (req, res) => {
    try {
        const { id } = req.params;

        const {
            title,
            description,
            latitude,
            longitude,
            price
        } = req.body;

        const image = req.file
            ? `/uploads/${req.file.filename}`
            : null;

        const query = `
            UPDATE hotels
            SET
                title = $1,
                description = $2,
                latitude = $3,
                longitude = $4,
                price = $5,
                image = COALESCE($6, image)
            WHERE id = $7
            RETURNING *
        `;

        const values = [
            title,
            description,
            latitude,
            longitude,
            price,
            image,
            id
        ];

        const result = await pool.query(query, values);

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Hotel not found"
            });
        }

        res.status(200).json({
            message: "Hotel updated successfully",
            hotel: result.rows[0]
        });

    } catch (error) {
        console.error("Error updating hotel:", error);

        res.status(500).json({
            message: "Failed to update hotel"
        });
    }
});


// DELETE - Delete a hotel
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "DELETE FROM hotels WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Hotel not found"
            });
        }

        res.status(200).json({
            message: "Hotel deleted successfully",
            hotel: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Failed to delete hotel"
        });
    }
});

module.exports = router;
