import Principal "mo:core/Principal";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Time "mo:core/Time";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";

actor {
  type SessionId = Text;
  type TaskName = Text;

  type Session = {
    user : Principal;
    taskId : Text;
    stepCount : Nat;
    cumReward : Float;
    done : Bool;
    created : Time.Time;
    updated : Time.Time;
  };

  module Session {
    public func compare(session1 : Session, session2 : Session) : Order.Order {
      switch (Principal.compare(session1.user, session2.user)) {
        case (#equal) { Text.compare(session1.taskId, session2.taskId) };
        case (order) { order };
      };
    };
  };

  type BaselineRun = {
    taskName : Text;
    score : Float;
    modelName : Text;
    timestamp : Time.Time;
  };

  module BaselineRun {
    public func compare(baselineRun1 : BaselineRun, baselineRun2 : BaselineRun) : Order.Order {
      switch (Text.compare(baselineRun1.taskName, baselineRun2.taskName)) {
        case (#equal) { Text.compare(baselineRun1.modelName, baselineRun2.modelName) };
        case (order) { order };
      };
    };
  };

  type LeaderboardEntry = {
    sessionId : Text;
    agentName : Text;
    taskName : Text;
    score : Float;
    timestamp : Time.Time;
  };

  module LeaderboardEntry {
    public func compare(leaderboardEntry1 : LeaderboardEntry, leaderboardEntry2 : LeaderboardEntry) : Order.Order {
      switch (Text.compare(leaderboardEntry1.taskName, leaderboardEntry2.taskName)) {
        case (#equal) { Text.compare(leaderboardEntry1.agentName, leaderboardEntry2.agentName) };
        case (order) { order };
      };
    };
  };

  type EnvironmentMeta = {
    name : Text;
    version : Text;
    description : Text;
    tasks : [Text];
  };

  let sessions = Map.empty<SessionId, Session>();
  let baselines = Map.empty<TaskName, BaselineRun>();
  let leaderboard = Map.empty<TaskName, List.List<LeaderboardEntry>>();

  let envMeta : EnvironmentMeta = {
    name = "EmailTriage";
    version = "1.0";
    description = "OpenEnv email triage environment";
    tasks = ["classify_email", "route_email"];
  };

  func getSessionInternal(sessionId : SessionId) : Session {
    switch (sessions.get(sessionId)) {
      case (null) { Runtime.trap("Session does not exist") };
      case (?session) { session };
    };
  };

  public query ({ caller }) func isSessionActive(sessionId : SessionId) : async Bool {
    sessions.containsKey(sessionId);
  };

  public shared ({ caller }) func createSession(user : Principal, taskId : Text) : async SessionId {
    let sessionId = user.toText();
    let session : Session = {
      user;
      taskId;
      stepCount = 0;
      cumReward = 0.0;
      done = false;
      created = Time.now();
      updated = Time.now();
    };
    sessions.add(sessionId, session);
    sessionId;
  };

  public query ({ caller }) func getSession(sessionId : SessionId) : async Session {
    getSessionInternal(sessionId);
  };

  public shared ({ caller }) func updateSession(sessionId : SessionId, stepCount : Nat, cumReward : Float) : async () {
    let session = getSessionInternal(sessionId);
    let updatedSession = {
      session with
      stepCount;
      cumReward;
      updated = Time.now();
    };
    sessions.add(sessionId, updatedSession);
  };

  public shared ({ caller }) func endSession(sessionId : SessionId) : async () {
    let session = getSessionInternal(sessionId);
    let updatedSession = {
      session with
      done = true;
      updated = Time.now();
    };
    sessions.add(sessionId, updatedSession);
  };

  func getBaselineInternal(taskName : TaskName) : BaselineRun {
    switch (baselines.get(taskName)) {
      case (null) { Runtime.trap("Baseline does not exist") };
      case (?baseline) { baseline };
    };
  };

  public shared ({ caller }) func storeBaseline(taskName : Text, score : Float, modelName : Text) : async () {
    let baseline : BaselineRun = {
      taskName;
      score;
      modelName;
      timestamp = Time.now();
    };
    baselines.add(taskName, baseline);
  };

  public query ({ caller }) func getBaseline(taskName : TaskName) : async BaselineRun {
    getBaselineInternal(taskName);
  };

  public query ({ caller }) func getAllBaselines() : async [BaselineRun] {
    baselines.values().toArray().sort();
  };

  public shared ({ caller }) func submitScore(sessionId : SessionId, agentName : Text, taskName : Text, score : Float) : async () {
    let entry : LeaderboardEntry = {
      sessionId;
      agentName;
      taskName;
      score;
      timestamp = Time.now();
    };
    let entries = switch (leaderboard.get(taskName)) {
      case (null) { List.empty<LeaderboardEntry>() };
      case (?entries) { entries };
    };
    entries.add(entry);
    leaderboard.add(taskName, entries);
  };

  public query ({ caller }) func getTopScores(taskName : Text) : async [LeaderboardEntry] {
    switch (leaderboard.get(taskName)) {
      case (null) { [] };
      case (?entries) {
        entries.values().toArray().sort().sliceToArray(0, 10);
      };
    };
  };

  public query ({ caller }) func getEnvironmentMeta() : async EnvironmentMeta {
    envMeta;
  };
};
