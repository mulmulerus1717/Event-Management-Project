export class AuthRepository {
  constructor({ User }) {
    this.User = User;
  }

  findByUsername(username) {
    return this.User.findOne({ where: { username } });
  }

  findById(id) {
    return this.User.findByPk(id);
  }

  /**
   * Saves the new session and returns the one it replaced (or null).
   * The row lock makes two logins at the same moment run one after the other, so the
   * second one always sees, and can notify, the session created by the first.
   */
  replaceSession(userId, newSessionId) {
    return this.User.sequelize.transaction(async (transaction) => {
      const user = await this.User.findByPk(userId, { transaction, lock: true });
      const oldSessionId = user.currentSessionId;
      await user.update({ currentSessionId: newSessionId }, { transaction });
      return oldSessionId;
    });
  }

  /** The sessionId condition stops an old session from logging out a newer one. */
  clearSession(userId, sessionId) {
    return this.User.update(
      { currentSessionId: null },
      { where: { id: userId, currentSessionId: sessionId } },
    );
  }
}
