import React, { useState, useEffect } from 'react';
import { Button, Form, InputGroup } from 'react-bootstrap';
import { FaHeart, FaRegHeart, FaSearch } from 'react-icons/fa';
import axios from 'axios';
import './sidebar.css'

function Songs() {
  const [items, setItems] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [playlist, setPlaylist] = useState([]);
  const [currentlyPlaying, setCurrentlyPlaying] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Fetch all items - this should work now
    axios.get('http://localhost:3000/items')
      .then(response => {
        console.log('Fetched items:', response.data); // Debug log
        setItems(response.data);
      })
      .catch(error => console.error('Error fetching items:', error));

    // Fetch favorites (if you have favorites endpoint)
    axios.get('http://localhost:3000/favorites')
      .then(response => setWishlist(response.data))
      .catch(error => {
        console.error('Error fetching favorites:', error);
        setWishlist([]); // Initialize as empty array
      });
  }, []);

//   // Filter songs based on search term
//   const filteredItems = items.filter(item =>
//   item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
//   item.singer.toLowerCase().includes(searchTerm.toLowerCase()) ||
//   item.genre.toLowerCase().includes(searchTerm.toLowerCase())
// );

  return (
    <div className="songs-container">
      <h2>Songs List</h2>
      
      {/* Search Bar */}
      <InputGroup className="mb-3">
        <Form.Control
          placeholder="Search by singer, genre, or song name"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <Button variant="outline-secondary">
          <FaSearch />
        </Button>
      </InputGroup>

      {/* Songs List */}
      <div className="songs-list">
        {filteredItems.length > 0 ? (
          filteredItems.map((item) => (
            <div key={item.id} className="song-item">
              <div className="song-info">
                <img 
                  src={item.imgUrl} 
                  alt={item.title}
                  className="song-image"
                  onError={(e) => {
                    e.target.src = '/default-album.jpg'; // Fallback image
                  }}
                />
                <div className="song-details">
                  <h5>{item.title}</h5>
                  <p>Artist: {item.singer}</p>
                  <p>Genre: {item.genre}</p>
                </div>
              </div>
              
              <div className="song-actions">
                <Button 
                  variant="primary" 
                  onClick={() => setCurrentlyPlaying(item)}
                >
                  Play
                </Button>
                <Button 
                  variant="outline-danger"
                  onClick={() => {
                    // Add to wishlist logic
                    if (!wishlist.find(w => w.id === item.id)) {
                      setWishlist([...wishlist, item]);
                    }
                  }}
                >
                  <FaHeart />
                </Button>
              </div>
            </div>
          ))
        ) : (
          <div className="no-songs">
            {items.length === 0 ? (
              <p>Loading songs...</p>
            ) : (
              <p>No songs found matching your search.</p>
            )}
          </div>
        )}
      </div>

      {/* Audio Player */}
      {currentlyPlaying && (
        <div className="audio-player">
          <h6>Now Playing: {currentlyPlaying.title}</h6>
          <audio 
            controls 
            src={currentlyPlaying.songUrl}
            autoPlay
          >
            Your browser does not support the audio element.
          </audio>
        </div>
      )}
    </div>
  );

  const removeFromPlaylist = async (itemId) => {
    try {
      // Find the item in the wishlist by itemId
      const selectedItem = playlist.find((item) => item.itemId === itemId);
      if (!selectedItem) {
        throw new Error('Selected item not found in wishlist');
      }
      // Make a DELETE request to remove the item from the wishlist
      await axios.delete(`http://localhost:3000/playlist/${selectedItem.id}`);
      // Refresh the wishlist items
      const response = await axios.get('http://localhost:3000/playlist');
      setPlaylist(response.data);
    } catch (error) {
      console.error('Error removing item from wishlist: ', error);
    }
  };
  
  const isItemInPlaylist = (itemId) => {
    return playlist.some((item) => item.itemId === itemId);
  };


  const filteredItems = items.filter((item) => {
    const lowerCaseQuery = searchTerm.toLowerCase();
    return (
      item.title.toLowerCase().includes(lowerCaseQuery) ||
      item.singer.toLowerCase().includes(lowerCaseQuery) ||
      item.genre.toLowerCase().includes(lowerCaseQuery)
    );
  });


    return (
      <div style={{display:"flex", justifyContent:"flex-end"}}>
      <div className="songs-container" style={{width:"1300px"}}>
        <div className="container mx-auto p-3">
          <h2 className="text-3xl font-semibold mb-4 text-center">Songs List</h2>
          <InputGroup className="mb-3">
            <InputGroup.Text id="search-icon">
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              type="search"
              placeholder="Search by singer, genre, or song name"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </InputGroup>
          <br />
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 row-cols-xl-4 g-4">
            {filteredItems.map((item, index) => (
              <div key={item.id} className="col">
                <div className="card h-100">
                  <img
                    src={item.imgUrl}
                    alt="Item Image"
                    className="card-img-top rounded-top"
                    style={{ height: '200px', width: '100%' }}
                  />
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h5 className="card-title">{item.title}</h5>
                      {isItemInWishlist(item.id) ? (
                        <Button
                          variant="light"
                          onClick={() => removeFromWishlist(item.id)}
                        >
                          <FaHeart color="red" />
                        </Button>
                      ) : (
                        <Button
                          variant="light"
                          onClick={() => addToWishlist(item.id)}
                        >
                          <FaRegHeart color="black" />
                        </Button>
                      )}
                    </div>
                    <p className="card-text">Genre: {item.genre}</p>
                    <p className="card-text">Singer: {item.singer}</p>
                    <audio controls className="w-100" id={`audio-${item.id}`} >
                      <source src={item.songUrl} />
                    </audio>
                  </div>
                  <div className="card-footer d-flex justify-content-center">
                    {isItemInPlaylist(item.id) ? (
                      <Button
                        variant="outline-secondary"
                        onClick={() => removeFromPlaylist(item.id)}
                      >
                        Remove From Playlist
                      </Button>
                    ) : (
                      <Button
                        variant="outline-primary"
                        onClick={() => addToPlaylist(item.id)}
                      >
                        Add to Playlist
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      </div>
    );
  }

export default Songs;
