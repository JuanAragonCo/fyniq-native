SCRIPT_LOCATION=$(cd -- "$( dirname -- "${BASH_SOURCE[0]}" )" &> /dev/null && pwd)
PARENT_DIR=$(cd -- "${SCRIPT_LOCATION}/.." &> /dev/null && pwd)

ENV_NAME="$1"

if [ -z $ENV_NAME ]; then
  echo "Copy-envs: ENV_NAME not provided!"
  exit 1
fi

SOURCE_PATH="${PARENT_DIR}/.env.${ENV_NAME}"


if [ ! -f ${SOURCE_PATH} ]; then
  echo "Copy-envs: There is not a valid .env file for ${ENV_NAME}"
  exit 1
fi

FINAL_PATH="${PARENT_DIR}/.env.local"

cp $SOURCE_PATH $FINAL_PATH
echo "$ENV_NAME file to $FINAL_PATH"

SOURCE_GOOGLE="${PARENT_DIR}/ios/GoogleService-Info-${ENV_NAME}.plist"

if [ ! -f $SOURCE_GOOGLE ]; then
  echo "Copy-envs: Not a valid google service file for ${ENV_NAME}"
  exit 1
fi

TARGET_GOOGLE="${PARENT_DIR}/ios/GoogleService-Info.plist"

cp $SOURCE_GOOGLE $TARGET_GOOGLE
echo "GoogleService for $ENV_FILE copied!"
