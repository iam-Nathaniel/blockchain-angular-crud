import { ethers } from "hardhat";
import { expect } from "chai";

describe("Todo contract", function () {
  it("should create and retrieve a todo", async function () {
    const Todo = await ethers.getContractFactory("Todo");
    const todo = await Todo.deploy();
    await todo.waitForDeployment();

    // Create a new todo
    const tx = await todo.create("First task");
    await tx.wait();

    // List todos
    const items = await todo.list();
    expect(items.length).to.equal(1);
    expect(items[0].title).to.equal("First task");
    expect(items[0].completed).to.equal(false);
  });

  it("should update a todo", async function () {
    const Todo = await ethers.getContractFactory("Todo");
    const todo = await Todo.deploy();
    await todo.waitForDeployment();

    // Create
    const tx = await todo.create("Update me");
    await tx.wait();

    // Update
    await (await todo.update(1, "Updated title", true)).wait();

    const item = await todo.get(1);
    expect(item.title).to.equal("Updated title");
    expect(item.completed).to.equal(true);
  });

  it("should delete a todo", async function () {
    const Todo = await ethers.getContractFactory("Todo");
    const todo = await Todo.deploy();
    await todo.waitForDeployment();

    // Create
    await (await todo.create("Delete me")).wait();

    // Delete
    await (await todo.remove(1)).wait();

    const items = await todo.list();
    expect(items.length).to.equal(0);
  });
});
