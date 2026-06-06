async function findOrFail(Model, id, options = {}) {
  const { label = Model.name, queryOptions } = options;
  const record = await Model.findByPk(id, queryOptions);
  if (!record) {
    const err = new Error(`${label} no encontrado/a`);
    err.status = 404;
    throw err;
  }
  return record;
}

module.exports = findOrFail;
