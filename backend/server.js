require("dotenv").config();

const app = require("./app");

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`\n🚀  AI Content Virality Analyzer`);
  console.log(`   Environment : ${process.env.NODE_ENV || "development"}`);
  console.log(`   Listening   : http://localhost:${PORT}`);
  console.log(`   Endpoints   : POST /analyze\n`);
});
