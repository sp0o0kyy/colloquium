import { describe, expect, it } from "vitest";
import { examSections } from "@/data/examQuestions";
import { generateExamTicket } from "@/data/examTicket";

describe("generateExamTicket", () => {
  it("creates two different sections with two different official questions in each", () => {
    for (let attempt = 0; attempt < 50; attempt += 1) {
      const ticket = generateExamTicket();

      expect(ticket.questions).toHaveLength(2);
      expect(new Set(ticket.questions.map((question) => question.category)).size).toBe(2);

      for (const ticketQuestion of ticket.questions) {
        expect(ticketQuestion.subtopics).toHaveLength(2);
        expect(new Set(ticketQuestion.subtopics).size).toBe(2);

        const sourceSection = examSections.find(
          (section) => section.category === ticketQuestion.category,
        );
        expect(sourceSection).toBeDefined();
        expect(ticketQuestion.subtopics.every((subtopic) => sourceSection?.questions.includes(subtopic))).toBe(true);
      }
    }
  });

  it("uses exactly five sections containing all 21 official questions", () => {
    expect(examSections).toHaveLength(5);
    const questions = examSections.flatMap((section) => section.questions);
    expect(questions).toHaveLength(21);
    expect(new Set(questions).size).toBe(21);
  });

  it("supports a deterministic random source for repeatable checks", () => {
    const ticket = generateExamTicket(() => 0);

    expect(ticket.questions).toHaveLength(2);
    expect(ticket.questions.every((question) => question.subtopics.length === 2)).toBe(true);
  });
});
