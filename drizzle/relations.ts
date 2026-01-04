import { relations } from "drizzle-orm/relations";
import { clients, clientActions } from "./schema";

export const clientActionsRelations = relations(clientActions, ({one}) => ({
	client: one(clients, {
		fields: [clientActions.clientId],
		references: [clients.id]
	}),
}));

export const clientsRelations = relations(clients, ({many}) => ({
	clientActions: many(clientActions),
}));