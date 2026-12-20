export function extractQueryParams(query) {
  return query
    .slice(1)
    .split("&")
    .reduce((queryParams, param) => {
      const [key, value] = param.split("=");

      if (key) {
        queryParams[decodeURIComponent(key)] = value
          ? decodeURIComponent(value.replace(/\+/g, " "))
          : "";
      }

      return queryParams;
    }, {});
}