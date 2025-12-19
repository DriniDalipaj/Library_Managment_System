import React, { useState, useEffect } from "react";
import adminService from "../services/adminService";
import aiService from "../services/aiService";
import "./AiPanel.css";

const AiPanel = () => {

  //Pjesa e komponentit ku ruhet
  //1. query e user
  const [queryAgent, setQueryAgent] = useState("");
  //2.Response e Ai nga backend
  const [queryResponse, setQueryResponse] = useState("");
  //3.Behet disable input dhe button kur loading
  const [queryLoading, setQueryLoading] = useState(false);


  //Cili userid do te zgjidhet
  const [selectedUserId, setSelectedUserId] = useState("");
  const [insightResponse, setInsightResponse] = useState("");
  //Ne menyre qe mos te behet submit dsa here
  const [insightLoading, setInsightLoading] = useState(false);


  //Vendosja e opsioneve dropdown ne users
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);


  //Behen load users
  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const usersData = await adminService.getAllUsers();
      setUsers(usersData);
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuerySubmit = async (e) => {
    e.preventDefault();
    //Tregohet loading satet dhe fshihet te gjitha old responses
    setQueryLoading(true);
    setQueryResponse("");
    
    try {
      //Dergohet pyetja ne backend dhe pasi interpretohet ne formen e nje query ne database kthehet result
      const response = await aiService.getRecommendations(queryAgent);
      setQueryResponse(response);
    } catch (error) {
      console.error("Error getting recommendations:", error);
      setQueryResponse({ 
        error: true, 
        message: error.response?.data?.message || "Failed to get recommendations. Please try again." 
      });
    } finally {
      setQueryLoading(false);
    }
  };

  //E njejt llogjike si me siper
  const handleInsightSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUserId) {
      alert("Please select a user");
      return;
    }
    
    setInsightLoading(true);
    setInsightResponse("");
    
    try {
      const response = await aiService.generateInsights(parseInt(selectedUserId));
      setInsightResponse(response);
    } catch (error) {
      console.error("Error generating insights:", error);
      setInsightResponse({ 
        success: false, 
        message: error.response?.data?.message || "Failed to generate insights. Please try again." 
      });
    } finally {
      setInsightLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }
  return (
    <div className="ai-panel">
      <div className="container">
        <h1>AI Panel </h1>
        
        <div className="ai-sections">

          <div className="ai-card">
            <h2>AI Query Agent</h2>
            <p className="description">Ask questions about your library</p>
            <form onSubmit={handleQuerySubmit}>
              <input
                type="text"
                placeholder="Ask a question about your library..."
                value={queryAgent}
                onChange={(e) => setQueryAgent(e.target.value)}
                required
                disabled={queryLoading}
              />

              <button type="submit" className="btn btn-primary" disabled={queryLoading}>
                {queryLoading ? "Processing..." : "Get Query Results"}
              </button>
            </form>


{/*Nje form e conditional rendering, qe te bej render  response 
box nese ajo ekziston */}

            {queryResponse && (

              <div className={`response-box ${!queryResponse.success ? 'error' : ''}`}>
                {/* Nese nuk kthehet respponse, show error message
                Nese eshte sukses, kthe response */}

                <strong>{!queryResponse.success ? "Error:" : "Response:"}</strong>


                {/* Nese query response eshte me sukses atehere:  */}
                {!queryResponse.success ? (
                  <p>{queryResponse.message}</p>
                ) : (
                  <div>
                    {queryResponse.results && queryResponse.results.length > 0 ? (
                      //Krijohet respone
                      <div>
                        <p className="result-count">Found {queryResponse.results.length} result(s)</p>
                        <div className="results-list">
                          {queryResponse.results.map((item, index) => (
                            <div key={index} className="result-item">
                              {Object.entries(item).map(([key, value]) => (
                                <div key={key} className="result-field">
                                  <span className="field-name">{key}:</span>
                                  <span className="field-value">{value !== null ? String(value) : 'null'}</span>
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p>{queryResponse.message || "No results found."}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>


{/* E njejt llogjike dhe per Library Insights */}
          <div className="ai-card">
            <h2>Library Insights</h2>
            <p className="description">Generate insights for specific users</p>
            <form onSubmit={handleInsightSubmit}>
              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                required
                disabled={insightLoading}
              >
                <option value="">Select a user...</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.email}) - {user.role}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn btn-primary" disabled={insightLoading}>
                {insightLoading ? "Generating..." : "Generate Insights"}
              </button>
            </form>
            {insightResponse && (
              <div className={`response-box ${!insightResponse.success ? 'error' : ''}`}>
                <strong>{!insightResponse.success ? "Error:" : "Insights:"}</strong>
                {!insightResponse.success ? (
                  <p>{insightResponse.message}</p>
                ) : (
                  <div className="insights-content">
                    <p>{insightResponse.insights}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiPanel;
