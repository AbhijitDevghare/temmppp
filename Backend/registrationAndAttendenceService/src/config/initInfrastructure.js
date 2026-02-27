const { sequelize, initDB } = require("../config/initDb");


class Infrastructure {
  constructor() {
    this.db = sequelize;
    
  }

  async init({ syncDBModels = false } = {}) {
    // Initialize DB
    await initDB(syncDBModels);

    // Initialize Redis (uncomment if you need Redis)
    ;

    console.log("✅ Infrastructure initialized (DB, ?)");
  }

  async shutdown() {
    try {
      await this.db.close();
      console.log("🛑 Database connection closed");
    } catch (err) {
      console.error("❌ Error shutting down infrastructure:", err.message);
    }
  }
}

// Export singleton instance
module.exports = new Infrastructure();
