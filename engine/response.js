
/*
 * RZEPUŚ AI
 * Moduł przygotowywania odpowiedzi
 */

class RzepusResponse {

  constructor() {
    this.language = "polski";
    this.personality = "pomocny, rzeczowy i przyjazny";
  }

  async generate(context) {

    if (!context || !context.question) {
      throw new Error("Brak pytania do analizy.");
    }

    // Przygotowanie danych dla serwera AI
    const response = await fetch("/api/chat", {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        question: context.question,
        memory: context.memory || [],
        knowledge: context.knowledge || [],
        internet: context.internet || []
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "Nie udało się wygenerować odpowiedzi."
      );
    }

    if (
      typeof data.reply !== "string" ||
      !data.reply.trim()
    ) {
      throw new Error("Silnik AI nie zwrócił odpowiedzi.");
    }

    return data.reply;
  }

}

export default RzepusResponse;
