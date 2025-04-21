import React, { useState } from "react";

const DEFAULT_PARAMS = [
  "Attire",
  "Background",
  "Facial Expression",
  "Head Pose",
  "Presence of Additional Faces",
  "Accessories",
  "Grooming",
  "Image Quality",
  "Lighting Condition",
  "Liveness Indicator",
  "Facial Alignment",
  "Additional Checks"
];

const DEFAULT_REVIEW_VALUES = {
  Attire: ["mismatched", "unclear"],
  Background: ["inconsistent", "unclear"],
  "Facial Expression": ["anxious", "distracted", "unclear"],
  "Head Pose": ["tilted", "off-center", "unnatural"],
  "Presence of Additional Faces": ["yes"],
  Accessories: ["unusual", "obscured", "unclear"],
  Grooming: ["unkempt", "unclear"],
  "Image Quality": ["low", "blurry", "unclear"],
  "Lighting Condition": ["low light", "backlit", "unclear"],
  "Additional Checks": [
    "Airforce Uniform", "Animals", "Army Uniform", "Auto Rickshaw", "Bean bag", "Bed", "Bicycle", "Bike", "Black Coat", "Blackboard", "Bullock Cart", "Bungalow", "Bus", "Cab", "Car", "Car Interiors", "Chair", "Chef Uniform", "Chef's Hat", "Chemist", "CISF Uniform", "Cloth Rack", "Coin Pouch", "Construction Work", "Cubicles", "Desk", "Food Cart", "Food Stall", "Footpath", "Formal Clothes", "Fridge", "Garage", "Garden", "Gas Stove", "General Store", "Green Screen", "Grocery Store", "Gym Helmet", "Hut", "Kitchen", "Laptop", "Macbook", "Meeting Room", "Mobiles", "Monitors", "Navy Uniform", "Open Field", "Plastic Chair", "Police Uniform", "Rapid Metro", "Shop", "Store", "Suit", "Supermarket", "Swiggy Tshirt", "Tea Kettle", "Tool box", "Topless", "Tractor", "Traffic Signal", "Trial Room", "Umbrella", "Underbshirt", "Ultracompany Tshirt", "Vanity Mirror", "Vegetables", "Warehouse", "Watchman Uniform", "Weighing Scale", "Whiteboard", "Zomato Tshirt", "none", "unclear"
  ]
};

// Default allowed values for known parameters
const DEFAULT_ALLOWED_VALUES = {
  Attire: ["formal", "casual", "uniform", "mismatched", "unclear"],
  Background: ["home", "office", "shop", "outdoor", "studio", "inconsistent", "unclear"],
  "Facial Expression": ["neutral", "smiling", "anxious", "distracted", "unclear"],
  "Head Pose": ["frontal", "side", "tilted", "downward", "upward", "off-center", "unnatural", "unclear"],
  "Presence of Additional Faces": ["yes", "no", "unclear"],
  Accessories: ["none", "eyewear", "headphones", "cap", "luxury item", "unusual", "obscured", "unclear"],
  Grooming: ["well-groomed", "unkempt", "average", "unclear"],
  "Image Quality": ["high", "medium", "low", "blurry", "dark", "overexposed", "unclear"],
  "Lighting Condition": ["natural", "artificial", "low light", "backlit", "unclear"],
  "Liveness Indicator": ["natural posture", "forced", "static", "unclear"],
  "Facial Alignment": ["aligned", "off-center", "distorted", "unclear"],
  "Additional Checks": [
    "Airforce Uniform", "Animals", "Army Uniform", "Auto Rickshaw", "Bean bag", "Bed", "Bicycle", "Bike", "Black Coat", "Blackboard", "Bullock Cart", "Bungalow", "Bus", "Cab", "Car", "Car Interiors", "Chair", "Chef Uniform", "Chef's Hat", "Chemist", "CISF Uniform", "Cloth Rack", "Coin Pouch", "Construction Work", "Cubicles", "Desk", "Food Cart", "Food Stall", "Footpath", "Formal Clothes", "Fridge", "Garage", "Garden", "Gas Stove", "General Store", "Green Screen", "Grocery Store", "Gym Helmet", "Hut", "Kitchen", "Laptop", "Macbook", "Meeting Room", "Mobiles", "Monitors", "Navy Uniform", "Open Field", "Plastic Chair", "Police Uniform", "Rapid Metro", "Shop", "Store", "Suit", "Supermarket", "Swiggy Tshirt", "Tea Kettle", "Tool box", "Topless", "Tractor", "Traffic Signal", "Trial Room", "Umbrella", "Underbshirt", "Ultracompany Tshirt", "Vanity Mirror", "Vegetables", "Warehouse", "Watchman Uniform", "Weighing Scale", "Whiteboard", "Zomato Tshirt", "none", "unclear"
  ]
};

function Settings({ params, setParams, reviewValues, setReviewValues, onBack }) {
  // --- Add Parameter Modal State ---
  const [showAddModal, setShowAddModal] = React.useState(false);
  const [addParamName, setAddParamName] = React.useState("");
  const [addAllowedValues, setAddAllowedValues] = React.useState("");
  const [addReviewValues, setAddReviewValues] = React.useState("");
  // Allowed values for each parameter (editable, persistent)
  const [allowedValues, setAllowedValues] = React.useState(() => {
    const saved = localStorage.getItem("allowedValues");
    if (saved) return JSON.parse(saved);
    return { ...DEFAULT_ALLOWED_VALUES };
  });
  const [editingAllowed, setEditingAllowed] = React.useState({});
  React.useEffect(() => {
    localStorage.setItem("allowedValues", JSON.stringify(allowedValues));
  }, [allowedValues]);
  const [paramInput, setParamInput] = useState("");
  const [editingReview, setEditingReview] = useState({});

  const handleAddParam = () => {
    if (paramInput && !params.includes(paramInput)) {
      setParams([...params, paramInput]);
      setParamInput("");
    }
  };

  const handleRemoveParam = (param) => {
    setParams(params.filter((p) => p !== param));
    const newReview = { ...reviewValues };
    delete newReview[param];
    setReviewValues(newReview);
  };

  const handleReviewChange = (param, value) => {
    setEditingReview({ ...editingReview, [param]: value });
  };

  const handleSaveReview = (param) => {
    setReviewValues({
      ...reviewValues,
      [param]: editingReview[param]
        .split(",")
        .map((v) => v.trim())
        .filter((v) => v),
    });
    setEditingReview({ ...editingReview, [param]: undefined });
  };

  return (
    <div style={{
      position: "fixed",
      left: 0, top: 0, width: "100vw", height: "100vh", zIndex: 2000,
      background: "rgba(10,20,40,0.12)",
      display: "flex", alignItems: "center", justifyContent: "center"
    }}>
      <div style={{
        maxWidth: 800,
        margin: "40px auto",
        padding: 36,
        borderRadius: 18,
        background: "#fff",
        boxShadow: "0 2px 24px #0001",
        border: "none",
        color: "#232a36",
        fontFamily: "'Inter', 'Segoe UI', 'Roboto', 'Arial', sans-serif",
        maxHeight: "90vh",
        overflowY: "auto"
      }}>

      {/* Navigation Bar */}
      <div style={{ display: "flex", alignItems: "center", marginBottom: 32 }}>
        <button onClick={onBack} style={{
          fontSize: 18,
          padding: "8px 22px",
          borderRadius: 8,
          border: "none",
          background: "#e4f7e7",
          color: "#232a36",
          fontWeight: 700,
          cursor: "pointer",
          marginRight: 22,
          boxShadow: "0 2px 8px #e4f7e7"
        }}>← Back</button>
        <h2 style={{ margin: 0, flex: 1, textAlign: "center", color: "#232a36", letterSpacing: 1.5, fontWeight: 800 }}>Settings</h2>
        <div style={{ width: 90 }} /> {/* Spacer for alignment */}
      </div>
      <h3 style={{ color: "#232a36", marginBottom: 24, fontWeight: 700, letterSpacing: 1 }}>Parameters to Check</h3>
      <div style={{
        display: "flex",
        gap: 18,
        flexWrap: "wrap",
        marginBottom: 32,
        justifyContent: "flex-start"
      }}>
        {params.map((param) => (
          <div key={param} style={{
            background: "#fff",
            borderRadius: 16,
            padding: 22,
            minWidth: 340,
            maxWidth: 380,
            flex: "1 1 340px",
            boxShadow: "0 2px 16px #e4f7e7",
            marginBottom: 18,
            border: "1px solid #e4f7e7",
            color: "#232a36",
            position: "relative",
            transition: "box-shadow 0.2s",
            willChange: "box-shadow"
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <b style={{ fontSize: 18, color: "#232a36", letterSpacing: 0.5 }}>{param}</b>
              <button onClick={() => handleRemoveParam(param)} style={{ background: "#fff", border: "1px solid #ff3b5c", borderRadius: 8, color: "#ff3b5c", fontWeight: 700, fontSize: 18, padding: "4px 13px", cursor: "pointer", boxShadow: "0 1px 4px #e4f7e7" }}>✕</button>
            </div>
            {/* Allowed values (editable) section */}
            <div style={{ marginTop: 10, fontSize: 14, color: "#1976d2" }}>
              <span style={{ fontWeight: 500 }}>All allowed values:</span>
              {editingAllowed[param] !== undefined ? (
                <span style={{ marginLeft: 8 }}>
                  <input
                    type="text"
                    value={editingAllowed[param]}
                    onChange={e => setEditingAllowed({ ...editingAllowed, [param]: e.target.value })}
                    placeholder="Comma-separated values"
                    style={{ width: 220, padding: 5, borderRadius: 5, border: "1px solid #ccc" }}
                  />
                  <button
                    style={{ marginLeft: 8, background: "#388e3c", color: "#fff", border: "none", borderRadius: 5, padding: "4px 12px", cursor: "pointer" }}
                    onClick={() => {
                      setAllowedValues({
                        ...allowedValues,
                        [param]: editingAllowed[param].split(",").map(v => v.trim()).filter(v => v),
                      });
                      setEditingAllowed({ ...editingAllowed, [param]: undefined });
                    }}
                  >Save</button>
                  <button
                    style={{ marginLeft: 6, background: "#eee", color: "#333", border: "none", borderRadius: 5, padding: "4px 10px", cursor: "pointer" }}
                    onClick={() => setEditingAllowed({ ...editingAllowed, [param]: undefined })}
                  >Cancel</button>
                </span>
              ) : (
                <span style={{ color: "#333", marginLeft: 8 }}>
                  {(allowedValues[param] || DEFAULT_ALLOWED_VALUES[param] || []).length > 0
                    ? (allowedValues[param] || DEFAULT_ALLOWED_VALUES[param]).join(", ")
                    : <i>none defined</i>}
                  <button
                    style={{ marginLeft: 8, background: "#e4f7e7", color: "#232a36", border: "none", borderRadius: 5, padding: "3px 10px", cursor: "pointer", fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    onClick={() => setEditingAllowed({ ...editingAllowed, [param]: (allowedValues[param] || DEFAULT_ALLOWED_VALUES[param] || []).join(", ") })}
                    aria-label="Edit Allowed Values"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline', verticalAlign: 'middle' }}>
  <rect x="2" y="2" width="20" height="20" rx="5" fill="none" stroke="currentColor" strokeWidth="2"/>
  <path d="M16.475 7.475a2.121 2.121 0 0 1 3 3L10 20l-4 1 1-4 9.475-9.525z" fill="none" stroke="currentColor" strokeWidth="2"/>
</svg>
                  </button>
                </span>
              )}
            </div>
            <div style={{ marginTop: 13, fontSize: 14, color: "#555" }}>Review values:</div>
            {editingReview[param] !== undefined ? (
              <div style={{ marginTop: 6 }}>
                <input
                  type="text"
                  value={editingReview[param]}
                  onChange={(e) => handleReviewChange(param, e.target.value)}
                  placeholder="Comma-separated values"
                  style={{ width: 200, padding: 5, borderRadius: 5, border: "1px solid #ccc" }}
                />
                <button style={{ marginLeft: 8, background: "#388e3c", color: "#fff", border: "none", borderRadius: 5, padding: "4px 12px", cursor: "pointer" }} onClick={() => handleSaveReview(param)}>Save</button>
                <button style={{ marginLeft: 6, background: "#eee", color: "#333", border: "none", borderRadius: 5, padding: "4px 10px", cursor: "pointer" }} onClick={() => setEditingReview({ ...editingReview, [param]: undefined })}>Cancel</button>
              </div>
            ) : (
              <div style={{ marginTop: 6 }}>
                <span style={{ color: "#d32f2f" }}>
                  {(reviewValues[param] || []).join(", ") || <i>none</i>}
                </span>
                <button style={{ marginLeft: 8, background: "#e4f7e7", color: "#232a36", border: "none", borderRadius: 5, padding: "3px 10px", cursor: "pointer", fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setEditingReview({ ...editingReview, [param]: (reviewValues[param] || []).join(", ") })} aria-label="Edit Review Values"> <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" style={{ display: 'inline', verticalAlign: 'middle' }}><rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M8 16l7.06-7.06a1.5 1.5 0 1 1 2.12 2.12L10 18l-4 1 1-4z" fill="none" stroke="currentColor" strokeWidth="2"/></svg>
                  Edit
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
      {/* Add Parameter Modal Trigger */}
      <div style={{ margin: "18px 0 10px 0", display: "flex", alignItems: "center", gap: 10 }}>
        <button
          onClick={() => setShowAddModal(true)}
          style={{ background: "#1976d2", color: "#fff", border: "none", borderRadius: 7, padding: "7px 18px", fontSize: 16, cursor: "pointer" }}
        >
          Add Parameter
        </button>
      </div>

      {/* Add Parameter Modal */}
      {showAddModal && (
        <div style={{
          position: "fixed", left: 0, top: 0, width: "100vw", height: "100vh", zIndex: 1000,
          background: "rgba(0,0,0,0.25)", display: "flex", alignItems: "center", justifyContent: "center"
        }}>
          <div style={{ background: "#fff", borderRadius: 12, padding: 32, minWidth: 350, boxShadow: "0 2px 16px #0003", position: "relative" }}>
            <button
              onClick={() => setShowAddModal(false)}
              style={{ position: "absolute", right: 14, top: 12, background: "none", border: "none", fontSize: 22, color: "#888", cursor: "pointer" }}
              aria-label="Close"
            >×</button>
            <h3 style={{ marginTop: 0, color: "#1976d2" }}>Add New Parameter</h3>
            <form
              onSubmit={e => {
                e.preventDefault();
                if (!addParamName.trim()) return;
                if (params.includes(addParamName.trim())) return;
                setParams([...params, addParamName.trim()]);
                setAllowedValues({ ...allowedValues, [addParamName.trim()]: addAllowedValues.split(",").map(v => v.trim()).filter(v => v) });
                setReviewValues({ ...reviewValues, [addParamName.trim()]: addReviewValues.split(",").map(v => v.trim()).filter(v => v) });
                setShowAddModal(false);
                setAddParamName("");
                setAddAllowedValues("");
                setAddReviewValues("");
              }}
            >
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontWeight: 500, marginBottom: 4 }}>Parameter Name</label>
                <input
                  type="text"
                  value={addParamName}
                  onChange={e => setAddParamName(e.target.value)}
                  required
                  style={{ width: "100%", padding: 7, borderRadius: 6, border: "1px solid #bbb" }}
                  placeholder="e.g. Eye Color"
                  autoFocus
                />
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontWeight: 500, marginBottom: 4 }}>Allowed Values <span style={{ color: "#888", fontSize: 13 }}>(comma separated)</span></label>
                <input
                  type="text"
                  value={addAllowedValues}
                  onChange={e => setAddAllowedValues(e.target.value)}
                  style={{ width: "100%", padding: 7, borderRadius: 6, border: "1px solid #bbb" }}
                  placeholder="e.g. blue, green, brown, hazel"
                />
              </div>
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: "block", fontWeight: 500, marginBottom: 4 }}>Review Values <span style={{ color: "#888", fontSize: 13 }}>(comma separated)</span></label>
                <input
                  type="text"
                  value={addReviewValues}
                  onChange={e => setAddReviewValues(e.target.value)}
                  style={{ width: "100%", padding: 7, borderRadius: 6, border: "1px solid #bbb" }}
                  placeholder="e.g. mismatched, unclear"
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={{ background: "#eee", color: "#333", border: "none", borderRadius: 7, padding: "7px 18px", fontSize: 15, cursor: "pointer" }}
                >Cancel</button>
                <button
                  type="submit"
                  style={{ background: "#1976d2", color: "#fff", border: "none", borderRadius: 7, padding: "7px 18px", fontSize: 15, cursor: "pointer" }}
                >Add</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={{ marginTop: 38, textAlign: "center", color: "#888", fontSize: 15 }}>
        <small>Customize which parameters are checked and what values trigger a review suggestion.<br />Your settings are securely saved and synced with the server.</small>
      </div>
      </div>
    </div>
  );
}

export { DEFAULT_PARAMS, DEFAULT_REVIEW_VALUES };
export default Settings;
