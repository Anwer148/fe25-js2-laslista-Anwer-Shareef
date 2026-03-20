const FIREBASE_URL = "https://my-proje-dac38-default-rtdb.europe-west1.firebasedatabase.app/boklista/"; 

class Book {
    constructor(id, title, author, favorite, timestamp) {
        this.id = id;
        this.title = title;
        this.author = author;
        this.favorite = favorite;
        this.timestamp = timestamp || Date.now();
    }
}

let allBooks = [];

async function fetchBooks() {
    const response = await fetch(`${FIREBASE_URL}.json`);
    const data = await response.json();
    
    if (!data) return [];
    
    return Object.keys(data).map(key => {
        const b = data[key];
        return new Book(key, b.title, b.author, b.favorite, b.timestamp);
    });
}

async function addBook(title, author, favorite) {
    const newBookData = {
        title,
        author,
        favorite,
        timestamp: Date.now()
    };
    await fetch(`${FIREBASE_URL}.json`, {
        method: 'POST',
        body: JSON.stringify(newBookData)
    });
    init();
}

async function deleteBook(id) {
    await fetch(`${FIREBASE_URL}/${id}.json`, { method: 'DELETE' });
    init();
}

async function toggleFavorite(id, currentStatus) {
    await fetch(`${FIREBASE_URL}/${id}.json`, {
        method: 'PATCH',
        body: JSON.stringify({ favorite: !currentStatus })
    });
    init();
}

const filterBooks = (books, filterType) => {
    if (filterType === 'favorites') return books.filter(b => b.favorite);
    return [...books];
};

const sortBooks = (books, sortBy) => {
    const sorted = [...books];
    switch (sortBy) {
        case 'title-asc': return sorted.sort((a, b) => a.title.localeCompare(b.title));
        case 'title-desc': return sorted.sort((a, b) => b.title.localeCompare(a.title));
        case 'author-asc': return sorted.sort((a, b) => a.author.localeCompare(b.author));
        case 'author-desc': return sorted.sort((a, b) => b.author.localeCompare(a.author));
        case 'date-asc': return sorted.sort((a, b) => a.timestamp - b.timestamp);
        case 'date-desc': return sorted.sort((a, b) => b.timestamp - a.timestamp);
        default: return sorted;
    }
};

function render() {
    const filterType = document.getElementById('filter-select').value;
    const sortBy = document.getElementById('sort-select').value;
    const listContainer = document.getElementById('book-list');

    const processedBooks = sortBooks(filterBooks(allBooks, filterType), sortBy);

    listContainer.innerHTML = '';
    processedBooks.forEach(book => {
        const div = document.createElement('div');
        div.className = `book-card ${book.favorite ? 'book-card favorite' : ''}`;
        div.innerHTML = `
            <div>
                <strong>${book.title}</strong> - ${book.author}
            </div>
            <div>
                <button class="favorite-btn" onclick="toggleFavorite('${book.id}', ${book.favorite})">
                    ${book.favorite ? '❤️' : '🤍'}
                </button>
                <button onclick="deleteBook('${book.id}')"> Ta bort </button>
            </div>
        `;
        listContainer.appendChild(div);
    });
}

async function init() {
    allBooks = await fetchBooks();
    render();
}

document.getElementById('book-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('title').value;
    const author = document.getElementById('author').value;
   
    addBook(title, author,false);
    e.target.reset();
});

document.getElementById('filter-select').addEventListener('change', render);
document.getElementById('sort-select').addEventListener('change', render);
init();