import express from "express";
import mysql from "mysql2/promise";
//couldnt figure out input validation with forms but found this mdm mozilla article
//
const { query, validationResult } = await import("express-validator");

const app = express();
//for render
const port = process.env.PORT || 4000;
import config from "./config.mjs"; //so I dont upload my api key

app.set("view engine", "ejs");
app.use(express.static("public"));

//for Express to get values using POST method
app.use(express.urlencoded({ extended: true }));

//setting up database connection pool
const pool = mysql.createPool(config);

//routes
app.get("/", async (req, res) => {
  let autsql = `SELECT authorId, firstName, lastName
              FROM q_authors
              ORDER BY lastName`;
  const [authors] = await pool.query(autsql);

  let catsql = `SELECT distinct category
             from q_quotes
             order by category`;
  const [categories] = await pool.query(catsql);

  res.render("index", { authors, categories });
});

app.get("/searchByKeyword", async (req, res) => {
  let keyword = req.query.keyword;
  let sql = `SELECT quote, authorId, firstName, lastName
              FROM q_quotes
              NATURAL JOIN q_authors
              WHERE quote LIKE ?`;
  let sqlParams = [`%${keyword}%`];
  const [rows] = await pool.query(sql, sqlParams);
  res.render("results", { quotes: rows });
});

app.get("/searchByAuthor", async (req, res) => {
  let userAuthorId = req.query.authorId;
  let sql = `SELECT quote, authorId, firstName, lastName
              FROM q_quotes
              NATURAL JOIN q_authors
              WHERE authorId = ?`;
  let sqlParams = [userAuthorId];
  const [rows] = await pool.query(sql, sqlParams);
  res.render("results", { quotes: rows });
});

app.get("/searchByCategory", async (req, res) => {
  let categoryId = req.query.categoryId;
  let sql = `SELECT quote, authorId, firstName, lastName
             FROM q_quotes
             NATURAL JOIN q_authors
             WHERE category = ?`;

  let sqlParams = [categoryId];
  const [rows] = await pool.query(sql, sqlParams);
  res.render("results", { quotes: rows });
});

app.get(
  "/validateThenSearchByLikes",
  [query("lowerBound").isInt().toInt(), query("upperBound").isInt().toInt()],
  //this should prevent cross site scripting very simple though, it doesn't check if a > b but it does at least check if its ints.
  //im sure I could do like a clean() function or something to further prevent.
  async (req, res) => {
    const error = validationResult(req);
    if (!error.isEmpty()) {
      return res.send(error.array());
      //it just returns json for now, I dont format it since Im not actually sure how... maybe create another route?
    }

    let lowerBound = req.query.lowerBound;
    let upperBound = req.query.upperBound;

    let sql = `SELECT quote, authorId, firstName, lastName
             FROM q_quotes
             NATURAL JOIN q_authors
             WHERE likes >= ? AND likes <= ?`;

    let sqlParams = [lowerBound, upperBound];
    const [rows] = await pool.query(sql, sqlParams);
    res.render("results", { quotes: rows });
  },
);

app.get("/dbTest", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM q_authors");
    res.send(rows);
  } catch (err) {
    console.error("Database error:", err);
    res.status(500).send("Database error");
  }
}); //dbTest

app.get("/api/author/:id", async (req, res) => {
  let authorId = req.params.id;
  let sql = `SELECT *
              FROM q_authors
              WHERE authorId = ?`;
  const [rows] = await pool.query(sql, [authorId]);
  res.send(rows);
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
