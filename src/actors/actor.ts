import { Page } from "@playwright/test";
import { BrowseTheWeb } from "../abilities/browseTheWeb";

export class Actor {
  name: string;
  private abilities: Map<any, any>;
  memory: Map<string, any>;

  constructor(name: string) {
    this.name = name;
    this.abilities = new Map();
    this.memory = new Map();
  }

  whoCan(...abilities: any[]) {
    for (const ability of abilities) {
      this.abilities.set(ability.constructor, ability);
    }
    return this;
  }

  abilityTo(abilityType: any) {
    return this.abilities.get(abilityType);
  }

  async attemptsTo(...tasks: any[]) {
    for (const task of tasks) {
      await task.performAs(this);
    }
  }
}
