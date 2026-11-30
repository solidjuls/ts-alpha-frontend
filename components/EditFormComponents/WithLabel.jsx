const WithLabel = ({ labelText, children }) => {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <label
        htmlFor="dropdown"
        style={{
          fontSize: 15,
          fontWeight: 500,
          color: "var(--primary-text)",
          userSelect: "none",
          margin: 4,
          marginBottom: 8,
          marginRight: 15,
        }}
      >
        {labelText}
      </label>
      {children}
    </div>
  );
};

export default WithLabel;
