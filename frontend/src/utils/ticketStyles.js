// utils/ticketStyles.js

export const getTicketStatusStyle = (status) => {
  const upper = status?.toUpperCase() || "";
  const base = {
    border: "border-",
    badge: "border-",
  };

  switch (upper) {
    case "OPEN":
      return {
        border: "border-green-600",
        badge: "border-green-600 text-green-400 bg-green-950/10",
      };
    case "IN PROGRESS":
      return {
        border: "border-yellow-600",
        badge: "border-yellow-600 text-yellow-400 bg-yellow-950/10",
      };
    case "CLOSED":
      return {
        border: "border-red-600",
        badge: "border-red-600 text-red-400 bg-red-950/10",
      };
    default:
      return {
        border: "border-(--color-border)",
        badge: "border-(--color-border) text-foreground-muted",
      };
  }
};

export const getTicketPriorityStyle = (priority) => {
  const upper = priority?.toUpperCase() || "";
  switch (upper) {
    case "HIGH":
      return { bg: "bg-red-950/5" };
    case "MEDIUM":
      return { bg: "bg-yellow-950/5" };
    case "LOW":
      return { bg: "bg-green-950/5" };
    default:
      return { bg: "" };
  }
};
