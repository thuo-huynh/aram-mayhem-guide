// Champion select, read from the League Client's local API (unofficial; read only).
use serde::Deserialize;

/// The client writes "name:pid:port:password:protocol" to a lockfile while it runs.
pub fn parse_lockfile(text: &str) -> Option<(u16, String)> {
    let parts: Vec<&str> = text.trim().split(':').collect();
    match parts.as_slice() {
        [_, _, port, password, _] if !password.is_empty() => Some((port.parse().ok()?, password.to_string())),
        _ => None,
    }
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Session {
    local_player_cell_id: i64,
    #[serde(default)]
    my_team: Vec<Member>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Member {
    cell_id: i64,
    #[serde(default)]
    champion_id: i64,
}

/// The champion the player holds right now, as its numeric key; none before one is assigned.
pub fn my_champion(session: &Session) -> Option<i64> {
    session
        .my_team
        .iter()
        .find(|m| m.cell_id == session.local_player_cell_id)
        .map(|m| m.champion_id)
        .filter(|id| *id > 0)
}

/// Where League is installed, from the Riot uninstall entry (per user, then machine-wide);
/// ARAM_LOL_DIR overrides it.
#[cfg(windows)]
fn install_dir() -> Option<std::path::PathBuf> {
    use winreg::{enums::*, RegKey};
    if let Ok(dir) = std::env::var("ARAM_LOL_DIR") {
        return Some(dir.into());
    }
    const ENTRY: &str = r"Software\Microsoft\Windows\CurrentVersion\Uninstall\Riot Game league_of_legends.live";
    [HKEY_CURRENT_USER, HKEY_LOCAL_MACHINE].into_iter().find_map(|root| {
        RegKey::predef(root).open_subkey(ENTRY).ok()?.get_value::<String, _>("InstallLocation").ok().map(Into::into)
    })
}

#[cfg(not(windows))]
fn install_dir() -> Option<std::path::PathBuf> {
    std::env::var("ARAM_LOL_DIR").ok().map(Into::into)
}

/// The game mode ARAM Mayhem reports, for every one of its queues (normal, custom, tournament).
pub const MAYHEM: &str = "KIWI";

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Gameflow {
    #[serde(default)]
    game_data: Option<GameData>,
}

#[derive(Deserialize)]
struct GameData {
    queue: Queue,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Queue {
    #[serde(default)]
    game_mode: String,
}

/// The game mode of the lobby, queue or game the player is in; none when idle in the client.
pub fn game_mode(flow: &Gameflow) -> Option<String> {
    flow.game_data.as_ref().map(|d| d.queue.game_mode.clone()).filter(|m| !m.is_empty())
}

async fn get<T: serde::de::DeserializeOwned>(client: &reqwest::Client, path: &str) -> Option<T> {
    let lockfile = std::fs::read_to_string(install_dir()?.join("lockfile")).ok()?;
    let (port, password) = parse_lockfile(&lockfile)?;
    client
        .get(format!("https://127.0.0.1:{port}{path}"))
        .basic_auth("riot", Some(password))
        .send()
        .await
        .ok()?
        .error_for_status()
        .ok()?
        .json()
        .await
        .ok()
}

/// The numeric key of the champion the player holds in champion select, if the client is open and in one.
pub async fn current(client: &reqwest::Client) -> Option<i64> {
    my_champion(&get(client, "/lol-champ-select/v1/session").await?)
}

/// The current game mode from the client, which keeps answering during the game itself.
pub async fn mode(client: &reqwest::Client) -> Option<String> {
    game_mode(&get(client, "/lol-gameflow/v1/session").await?)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_port_and_password() {
        assert_eq!(parse_lockfile("LeagueClient:1234:52437:s3cr3t:https"), Some((52437, "s3cr3t".into())));
        assert_eq!(parse_lockfile("LeagueClient:1234:notaport:x:https"), None);
        assert_eq!(parse_lockfile(""), None);
    }

    #[test]
    fn finds_my_champion_in_my_team() {
        let session: Session = serde_json::from_str(
            r#"{"localPlayerCellId":2,"myTeam":[{"cellId":1,"championId":157},{"cellId":2,"championId":12}],"theirTeam":[]}"#,
        )
        .unwrap();
        assert_eq!(my_champion(&session), Some(12));
    }

    #[test]
    fn reads_the_game_mode() {
        let flow: Gameflow = serde_json::from_str(r#"{"phase":"Matchmaking","gameData":{"queue":{"id":2400,"gameMode":"KIWI"}}}"#).unwrap();
        assert_eq!(game_mode(&flow).as_deref(), Some(MAYHEM));
        let idle: Gameflow = serde_json::from_str(r#"{"phase":"None","gameData":{"queue":{"id":-1,"gameMode":""}}}"#).unwrap();
        assert_eq!(game_mode(&idle), None);
        assert_eq!(game_mode(&serde_json::from_str::<Gameflow>("{}").unwrap()), None);
    }

    #[test]
    fn nothing_before_a_champion_is_assigned() {
        let session: Session = serde_json::from_str(r#"{"localPlayerCellId":0,"myTeam":[{"cellId":0,"championId":0}]}"#).unwrap();
        assert_eq!(my_champion(&session), None);
    }
}
