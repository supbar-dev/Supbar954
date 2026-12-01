// Late-bound links between the wizard modules and the app, so that modules do not import each other in a circle:
//   hooks.partial(values)          the partial-fractions wizard (set in stepwizards.js)
//   hooks.openWizard(id, preset)   open a wizard with its fields filled in (set in main.js)
export const hooks = { partial: null, openWizard: null };
