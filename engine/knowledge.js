
/*
 * RZEPUŚ AI
 * Moduł własnej bazy wiedzy
 */

class RzepusKnowledge {

  constructor() {
    this.documents = [];
  }

  // Dodawanie dokumentu do bazy
  addDocument(title, content) {

    if (
      typeof title !== "string" ||
      typeof content !== "string" ||
      !title.trim() ||
      !content.trim()
    ) {
      return false;
    }

    this.documents.push({
      id: Date.now() + Math.random(),
      title: title.trim(),
      content: content.trim()
    });

    return true;
  }

  // Wyszukiwanie informacji w dokumentach
  async search(question) {

    if (typeof question !== "string") {
      return [];
    }

    const words = question
      .toLowerCase()
      .split(/\s+/)
      .filter(word => word.length > 2);

    const results = this.documents.map(document => {

      const text = (
        document.title + " " + document.content
      ).toLowerCase();

      const score = words.reduce((total, word) => {
        return total + (text.includes(word) ? 1 : 0);
      }, 0);

      return {
        title: document.title,
        content: document.content,
        score
      };

    });

    return results
      .filter(result => result.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }

  // Usuwanie dokumentu
  removeDocument(id) {
    const previousLength = this.documents.length;

    this.documents = this.documents.filter(
      document => document.id !== id
    );

    return this.documents.length < previousLength;
  }

  // Pobieranie liczby dokumentów
  getCount() {
    return this.documents.length;
  }

  // Eksport bazy wiedzy
  export() {
    return JSON.stringify(this.documents);
  }

  // Import bazy wiedzy
  import(data) {

    try {
      const parsed = JSON.parse(data);

      if (!Array.isArray(parsed)) {
        return false;
      }

      this.documents = parsed.filter(document =>
        document &&
        typeof document.title === "string" &&
        typeof document.content === "string"
      );

      return true;

    } catch {
      return false;
    }
  }

}

export default RzepusKnowledge;
