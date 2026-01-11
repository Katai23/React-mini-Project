import { useEffect, useState } from "react";
import "./App.css";

function App() {

  const [search, setSearch] = useState("");
  const [places, setPlaces] = useState([]);      // results from server
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(
    
    () => {

    //Clear everything and exit function if search is empty
    if(!search.trim()) 
      {
      //Clear Places list
      setPlaces([]);

      //Clear errors
      setError("");
      return;
      }

    //Need abort object to cancel requests
    const controller = new AbortController();

    //Wait a little bit between typing
    const timer = setTimeout(async () => {

      try {
        //First show loading message
        setLoading(true);
        //CLear errors
        setError("");

        //Send request and wait until finish. Also give Abort signal so cancel request
        const res = await fetch(
          `http://localhost:4001/trips?keywords=${encodeURIComponent(search)}`,
          { signal: controller.signal }
        );

        //Check if status is okay. If not, throw error
        if (!res.ok) {
          throw new Error("Request failed");
        }

        //Get json from response
        const json = await res.json();

        //Put data into places list
        setPlaces(json.data);
      }
      catch (e) {
        //Get error message
        setError(e.message);
      } 
      finally {
        //Remove loading message
        setLoading(false);
      }
    }, 300);

    //Function to do final clean up
    function cleanup()
    {
      //Reset timer
      clearTimeout(timer);
      //Cancel requests that still going
      controller.abort();
    }

    //Return function so "useEffect" can call one final time.
    return cleanup;
  }

  , [search]);

  return (
    <div className="App">
    
    <div className="section">
        <div className="inner">
            <div id="app-title"><h1>ค้นหาสถานที่ท่องเที่ยว</h1></div>
            <div id="app-search">
              <input
              type="text"
              placeholder="พิมพ์ชื่อสถานที่ หรือหมวดหมู่..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            </div>
      </div>
    </div>


    <div className="section">
      <div className="inner">  
            <div id="app-results">
              {loading && <p>กำลังค้นหา...</p>}
              {error && <p className="no-result">{error}</p>}

              {!loading &&
                !error &&
                places.map((place, index) => (
                  <div className="place-item" key={place.id ?? index}>
                    <div className="place-photo"><img src={place.photos?.[0]} alt={place.title ?? place.name} /></div>

                    <div className="place-info">
                      <div className="title">
                          <a href={place.url} target="_blank" rel="noreferrer">
                          {place.title ?? place.name}
                        </a>
                      </div>
                      <div className="description">
                        <p>{place.description.slice(0,85)}...</p>
                      </div>

                      
                      <div className="tags">
                        {(place.tags ?? []).map((tag, i) => (
                          <span
                            key={i}
                            className="tag"
                            onClick={() => setSearch(tag)}
                            role="button"
                            tabIndex={0}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="gallery">
                        {(place.photos ?? []).slice(1).map((url, i) => (
                          <img src={url} className="gallery-photo" />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}

              {!loading && !error && places.length === 0 && search.trim() && (
                <p className="no-result">ไม่พบผลลัพธ์</p>
              )}
            </div>

      </div>
    </div>

    </div>
  );
}

export default App;
