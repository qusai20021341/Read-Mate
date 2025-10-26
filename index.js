import express from "express";
import bodyParser from "body-parser"
import axios from "axios";
import pg from "pg";
const app=express();
const port=3000;
app.use(bodyParser.urlencoded({extended:true}));
app.use(express.static("public"));

const db=new pg.Client({
  user:"postgres",
  host: "localhost",
  database: "ReadMate",
  password: "Qq@0788204480",
  port:"5432"

});
db.connect();

async function getBookCover(title){
    const result=await axios.get(`https://openlibrary.org/search.json?title=${title}`);
    if (result.data.docs.length === 0) {
         return "/images/book_image.jfif";
    }
    const book=result.data.docs[0];
    const bookId=book.cover_i;
    const coverUrl = `https://covers.openlibrary.org/b/id/${bookId}-L.jpg`;
    return coverUrl;
}

app.get("/",async(req,res)=>{

    try{
    const books= await db.query("SELECT * FROM book");
    res.render("index.ejs",{books:books.rows})
    }catch(err){
        console.log(err)
    }
});

app.get("/add_book",(req,res)=>{

    res.render("add_book.ejs");

});
app.post("/add", async (req,res)=>{
    const bookTitle=req.body.title;
    const bookRating=parseInt(req.body.rating);
    const bookNotes=req.body.notes;
    const dateRead=req.body.date_read;
    const bookCover= await getBookCover(bookTitle);

    try{
        await db.query("INSERT INTO book(title,rating,notes,date_read,cover_url) VALUES ($1,$2,$3,$4,$5)",[bookTitle,bookRating,bookNotes,dateRead,bookCover]);
        res.redirect("/")

    }catch(err){
        console.log(err)
    }
});

app.get("/book_details/:id",async(req,res)=>{
    const id=parseInt(req.params.id);
    const result= await db.query("SELECT * FROM book WHERE id=$1",[id])
    const book=result.rows[0];

    res.render("book_details.ejs",{book:book});
});

app.get("/delete/:id",async (req,res)=>{
    const id=req.params.id;
    try{
        await db.query("DELETE FROM book WHERE id=$1 ",[id]);
        res.redirect("/");

    }catch(err) {

        console.log(err)
    }
});


app.get("/edit/:id",async (req,res)=>{
    const id=parseInt(req.params.id);
     try{
    const result= await db.query("SELECT * FROM book WHERE id=$1",[id])
    const book=result.rows[0];
    res.render("edit_book.ejs",{book:book});

    }catch(err) {

        console.log(err)
    }
});
app.post("/submit_edit/:id", async (req,res)=>{
    const id=parseInt(req.params.id);
    const edited_notes=req.body.edited_notes;
    const edited_rating=req.body.edited_rating;
    try{
        await db.query("UPDATE book SET notes=$1,rating=$2 WHERE id=$3",[edited_notes,edited_rating,id]);
        res.redirect(`/book_details/${id}`);

    }catch(err){
        console.log(err)
    }

})



app.listen(port,()=>{
  console.log(`server runing on port ${port}`);
});