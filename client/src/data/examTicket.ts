import { examSections, type ExamSection } from "@/data/examQuestions";

export type TicketQuestion = {
  category: string;
  subtopics: string[];
};

export type ExamTicket = {
  questions: TicketQuestion[];
};

function chooseTwo<T>(items: readonly T[], random: () => number): T[] {
  if (items.length < 2) {
    throw new Error("Для генерации билета нужно не менее двух вариантов.");
  }

  const shuffled = [...items];

  // Перемешиваем копию массива, не изменяя исходный список вопросов.
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const otherIndex = Math.floor(random() * (i + 1));
    const currentItem = shuffled[i];
    shuffled[i] = shuffled[otherIndex];
    shuffled[otherIndex] = currentItem;
  }

  return shuffled.slice(0, 2);
}

export function generateExamTicket(random: () => number = Math.random): ExamTicket {
  const selectedSections: ExamSection[] = chooseTwo(examSections, random);

  return {
    questions: selectedSections.map((section) => ({
      category: section.category,
      subtopics: chooseTwo(section.questions, random),
    })),
  };
}
