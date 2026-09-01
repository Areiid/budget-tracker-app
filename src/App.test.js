import { render,screen } from "@testing-library/react";
import App from "./App";
test("renders the budget tracker login",()=>{render(<App/>);expect(screen.getByRole("heading",{name:/make every dollar count/i})).toBeInTheDocument();expect(screen.getByRole("button",{name:/enter dashboard/i})).toBeInTheDocument();});
