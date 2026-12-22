
/*
 * RZEPUŚ AI
 * Główny moduł silnika
 */

const RzepusBrain = {

  name: "Rzepuś AI",
  version: "1.0.0",

  language: "pl",

  settings: {
    rememberConversation: true,
    useKnowledge: true,
    useInternet: false
  },

  // Główna funkcja obsługująca pytanie
  async think(message, modules = {}) {

    if (!message || typeof message !== "string") {
      throw new Error("Nie podano prawidłowej wiadomości.");
    }

    const question = message.trim();

    if (!question) {
      throw new Error("Wiadomość jest pusta.");
    }

    const context = {
      question,
      memory: [],
      knowledge: [],
      internet: []
    };

    // Pobieranie pamięci rozmowy
    if (modules.memory) {
      context.memory = await modules.memory.getContext();
    }

    // Pobieranie wiedzy
    if (modules.knowledge) {
      context.knowledge =
        await modules.knowledge.search(question);
    }

    // Wyszukiwanie internetowe
    if (this.settings.useInternet && modules.search) {
      context.internet =
        await modules.search.search(question);
    }

    // Przekazanie danych do modułu odpowiedzi
    if (!modules.response) {
      throw new Error("Brakuje modułu odpowiedzi AI.");
    }

    return await modules.response.generate(context);
  }

};

export default RzepusBrain;
