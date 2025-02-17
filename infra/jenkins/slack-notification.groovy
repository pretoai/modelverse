import jenkins.model.*
import hudson.plugins.slack.*

def slack = Jenkins.instance.getDescriptor("jenkins.plugins.slack.SlackNotifier")
slack.setTeamDomain("genai-discovery")
slack.setToken("${SLACK_TOKEN}")
slack.setRoomEnabled(true)
slack.setRoom("#devops-notifications")
slack.save()

def slackWorkspace = new SlackWorkspace("genai-discovery", "${SLACK_TOKEN}")
slack.getWorkspaces().add(slackWorkspace)
slack.save()
