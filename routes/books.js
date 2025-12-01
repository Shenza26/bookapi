const express = require('express');
const routes = express.Router();
const fs = require('fs');
const path = require('path');
const booksFilePath = path.join(__dirname, '..', 'data', 'books.json');

// Helper function to read books from the JSON file
function readBooksFromFile() {
    const data = fs.readFileSync(booksFilePath);
    return JSON.parse(data);
}
// Helper function to write books to the JSON file
function writeBooksToFile(books) {
    fs.writeFileSync(booksFilePath, JSON.stringify(books, null, 2));
}



//add a new book review with booktitle,author,reviewtext and rating.automatically generate a unique id for the review.set the status property to pending by default if not provided .store the review in dtata/reviews.json.validate rating between 1-5 in numbers.avoiid duplication of bookTitle and author combination

routes.post('/', (req, res) => {
    const { bookTitle, author, reviewText, rating, status } = req.body;
    if (!bookTitle || !author || !reviewText || rating === undefined) {
        return res.status(400).json({ message: 'bookTitle, author, reviewText, and rating are required.' });
    }
    if (typeof rating !== 'number' || rating < 1 || rating > 5) {
        return res.status(400).json({ message: 'Rating must be a number between 1 and 5.' });
    }

    

    const reviewsFilePath = path.join(__dirname, '..', 'data', 'reviews.json');
    let reviews = [];
    if (fs.existsSync(reviewsFilePath)) {
        const data = fs.readFileSync(reviewsFilePath);
        reviews = JSON.parse(data);
    }
    const newReview = {
        id: reviews.length > 0 ? reviews[reviews.length - 1].id + 1 : 1,
        bookTitle,
        author,
        reviewText,
        rating,
        status: status || 'pending'
    };
    reviews.push(newReview);
    fs.writeFileSync(reviewsFilePath, JSON.stringify(reviews, null, 2));
    res.status(201).json({ review: newReview });
});

//get all book review
routes.get('/', (req, res) => {
    const reviewsFilePath = path.join(__dirname, '..', 'data', 'reviews.json');
    if (!fs.existsSync(reviewsFilePath)) {
        return res.status(200).json([]);
    }
    const data = fs.readFileSync(reviewsFilePath);
    const reviews = JSON.parse(data);
    res.status(200).json(reviews);
});

//update a bookreview by id by keeping booktitle and author unchangeable
routes.put('/:id', (req, res) => {
    const reviewId = parseInt(req.params.id);
    const { reviewText, rating, status } = req.body;
    const reviewsFilePath = path.join(__dirname, '..', 'data', 'reviews.json');
    if (!fs.existsSync(reviewsFilePath)) {
        return res.status(404).json({ message: 'Review not found.' });
    }
    const data = fs.readFileSync(reviewsFilePath);
    let reviews = JSON.parse(data);
    const reviewIndex = reviews.findIndex(r => r.id === reviewId);
    if (reviewIndex === -1) {
        return res.status(404).json({ message: 'Review not found.' });
    }
    if (rating !== undefined) {
        if (typeof rating !== 'number' || rating < 1 || rating > 5) {
            return res.status(400).json({ message: 'Rating must be a number between 1 and 5.' });
        }
        reviews[reviewIndex].rating = rating;
    }
    if (reviewText !== undefined) {
        reviews[reviewIndex].reviewText = reviewText;
    }
    if (status !== undefined) {
        reviews[reviewIndex].status = status;
    }
    fs.writeFileSync(reviewsFilePath, JSON.stringify(reviews, null, 2));
    res.status(200).json({ message: 'Review updated successfully', review: reviews[reviewIndex] });
});


//delete a book review by id
routes.delete('/:id', (req, res) => {
    const reviewId = parseInt(req.params.id);
    const reviewsFilePath = path.join(__dirname, '..', 'data', 'reviews.json');
    if (!fs.existsSync(reviewsFilePath)) {
        return res.status(404).json({ message: 'Review not found.' });
    }
    const data = fs.readFileSync(reviewsFilePath);
    let reviews = JSON.parse(data);
    const reviewIndex = reviews.findIndex(r => r.id === reviewId);
    if (reviewIndex === -1) {
        return res.status(404).json({ message: 'Review not found.' });
    }
    reviews.splice(reviewIndex, 1);
    fs.writeFileSync(reviewsFilePath, JSON.stringify(reviews, null, 2));
    res.status(200).json({ message: 'Review deleted successfully' });
});

module.exports = routes;