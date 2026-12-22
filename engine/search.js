
/*
 * RZEPUŚ AI
 * Moduł wyszukiwania internetowego
 *
 * Wyszukiwanie odbywa się przez bezpieczny serwer.
 * Klucze API nie mogą znajdować się w przeglądarce.
 */

class RzepusSearch {

  constructor() {
    this.enabled = false;
  }

  // Włączanie wyszukiwarki
  enable() {
    this.enabled = true;
  }

  // Wyłączanie wyszukiwarki
  disable() {
    this.enabled = false;
  }

  // Sprawdzanie stanu
  isEnabled() {
    return this.enabled;
  }

  // Wyszukiwanie informacji
  async search(question) {

    if (!this.enabled) {
      return [];
    }

    if (
      typeof question !== "string" ||
      !question.trim()
    ) {
      return [];
    }

    try {

      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          question: question.trim()
        })
      });

      if (!response.ok) {
        throw new Error("Nie udało się wyszukać informacji.");
      }

      const data = await response.json();

      if (!Array.isArray(data.results)) {
        return [];
      }

      return data.results;

    } catch (error) {

      console.error("Rzepuś Search:", error);

      return [];

    }
  }

}

export default RzepusSearch;
