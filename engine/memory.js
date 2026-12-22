
/*
 * RZEPUŚ AI
 * Moduł pamięci rozmowy
 */

class RzepusMemory {

  constructor(maxMessages = 30) {
    this.maxMessages = maxMessages;
    this.messages = [];
  }

  // Dodawanie wiadomości do pamięci
  addMessage(text, role) {

    if (!text || typeof text !== "string") {
      return false;
    }

    if (!["user", "assistant"].includes(role)) {
      return false;
    }

    this.messages.push({
      text: text.trim(),
      role,
      date: new Date().toISOString()
    });

    // Ograniczenie liczby zapamiętanych wiadomości
    if (this.messages.length > this.maxMessages) {
      this.messages.shift();
    }

    return true;
  }

  // Pobieranie historii rozmowy
  getContext() {
    return this.messages.map(message => ({
      text: message.text,
      role: message.role
    }));
  }

  // Czyszczenie pamięci
  clear() {
    this.messages = [];
  }

  // Liczba zapamiętanych wiadomości
  getCount() {
    return this.messages.length;
  }

  // Eksport historii do zapisu
  export() {
    return JSON.stringify(this.messages);
  }

  // Import historii
  import(data) {

    try {
      const parsed = JSON.parse(data);

      if (!Array.isArray(parsed)) {
        return false;
      }

      this.messages = parsed
        .filter(message =>
          message &&
          typeof message.text === "string" &&
          ["user", "assistant"].includes(message.role)
        )
        .slice(-this.maxMessages);

      return true;

    } catch {
      return false;
    }
  }

}

export default RzepusMemory;
