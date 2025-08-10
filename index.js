import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import { render } from "ejs";

const app = express();
const port = 3000;
const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "world",
  password:"",
  port: 5432,
});
db.connect(); //nezapomenout

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

async function checkVisisted() {
  const result = await db.query("SELECT country_code FROM visited_countries");
  let countries = [];

  result.rows.forEach((country) => {
    countries.push(country.country_code);
  });
  return countries;
}

app.get("/", async (req, res) => {
  const countries = await checkVisisted();
  res.render("index.ejs", {countries: countries, total: countries.length});
  // db.end();
});

app.post("/add", async (req, res)=> {
  
  
  try {
    const inputCountry = req.body.country.trim().toLowerCase();
    const resultCountries = await db.query("SELECT * FROM countries");

      try {
      const match = Object.values(resultCountries.rows).find(
        country => String(country.country_name).toLowerCase().includes(inputCountry)
      );
      console.log(match);

        try {
          const countryCode = match.country_code;
          await db.query("INSERT INTO visited_countries (country_code) VALUES($1)", [countryCode]);
          res.redirect("/");

        } catch (error) {
          console.log(error);
          const countries = await checkVisisted();
          res.render("index.ejs", {
            countries: countries, total: countries.length, error: "Coutry has already been added, try again"
          })
        }


    } catch (error) {
      console.log(error);
      const countries = await checkVisisted();
      res.render("index.ejs", {
        countries: countries, total: countries.length, error: "Country name does not exist, try again"
      })
    }

  } catch (error) {
    console.log(error);
    const countries = await checkVisisted();
    res.render("index.ejs", 
      {countries: countries, total: countries.length, error: "Invalid input"})
  }
  
})

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
