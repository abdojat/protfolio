import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import Projects from "./Projects";
import api from "../services/api";

jest.mock("../services/api", () => ({ __esModule: true, default: { get: jest.fn() } }));

const get = api.get as jest.Mock;
const selectedProjects = [
    ["Distributed Publish/Subscribe Messaging System", "https://github.com/abdojat/MessagingSystem"],
    ["Compiler Assignment Project", "https://github.com/abdojat/my-compiler"],
    ["Distributed HTTP Aggregator", "https://github.com/abdojat/distributed-http-aggregator"],
];
const apiResponse = (items: unknown) => ({ data: { success: true, data: { projects: { items } } } });

beforeEach(() => { get.mockReset(); });

async function expectSelectedProjects() {
    expect(await screen.findByText(/showing selected projects/i)).toBeInTheDocument();
    for (const [title, url] of selectedProjects) {
        expect(screen.getByText(title)).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "View source for " + title })).toHaveAttribute("href", url);
    }
    expect(screen.queryByText("No projects available.")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Live Demo" })).not.toBeInTheDocument();
}

it("shows the live project list when the API succeeds", async () => {
    get.mockResolvedValue(apiResponse([
        { title: "Live project", description: "Returned by the API", technologies: ["TypeScript"] },
    ]));
    render(<Projects />);

    expect(await screen.findByText("Live project")).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith("/portfolio", expect.objectContaining({ signal: expect.anything() }));
    expect(screen.queryByText(/showing selected projects/i)).not.toBeInTheDocument();
    expect(screen.queryByText(selectedProjects[0][0])).not.toBeInTheDocument();
});

it("preserves an intentionally empty response", async () => {
    get.mockResolvedValue(apiResponse([]));
    render(<Projects />);

    expect(await screen.findByText("No projects available.")).toBeInTheDocument();
    expect(screen.queryByText(/showing selected projects/i)).not.toBeInTheDocument();
});

it("shows source-linked selections when the API rejects", async () => {
    get.mockRejectedValue(new Error("Network error"));
    render(<Projects />);
    await expectSelectedProjects();
});

it.each([
    ["a missing project list", { data: { success: true, data: {} } }],
    ["an invalid project", apiResponse([{ title: "Incomplete entry" }])],
    ["an error envelope", { data: { success: false, data: { projects: { items: [] } } } }],
])("uses the fallback for %s", async (_label, response) => {
    get.mockResolvedValue(response);
    render(<Projects />);
    await expectSelectedProjects();
});
