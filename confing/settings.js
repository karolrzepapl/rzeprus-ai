
/*
 * RZEPUŚ AI
 * Główne ustawienia silnika
 */

const RzepusSettings = {

  name: "Rzepuś AI",
  version: "1.0.0",

  language: "pl",

  model: {
    provider: "groq",
    temperature: 0.4,
    maxTokens: 1000
  },

  memory: {
    enabled: true,
    maxMessages: 30
  },

  knowledge: {
    enabled: true,
    maxResults: 5
  },

  search: {
    enabled: false
  }

};

export default RzepusSettings;
