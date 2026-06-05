import { render, screen } from "@testing-library/react";
import { EmptyState } from "../../src/components/EmptyState";

test("renders empty state content", () => {
  render(
    <EmptyState title="Nada encontrado" description="Ajuste os filtros para buscar novamente." />,
  );

  expect(screen.getByText("Nada encontrado")).toBeInTheDocument();
  expect(screen.getByText("Ajuste os filtros para buscar novamente.")).toBeInTheDocument();
});
