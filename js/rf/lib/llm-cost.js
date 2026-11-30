/** Pure LLM cost estimation. Prices are caller-supplied (from llm-prices.json or manual edits). */

export function estimateLlmCost({
  inputTokens = 0,
  outputTokens = 0,
  inputPerMillion = 0,
  outputPerMillion = 0,
  requests = 1,
  requestsPerDay = 0,
  requestsPerMonth = 0,
  usdToBrl = 0
} = {}) {
  const inTok = Math.max(0, Number(inputTokens) || 0);
  const outTok = Math.max(0, Number(outputTokens) || 0);
  const inPrice = Math.max(0, Number(inputPerMillion) || 0);
  const outPrice = Math.max(0, Number(outputPerMillion) || 0);
  const req = Math.max(0, Number(requests) || 0);
  const perDay = Math.max(0, Number(requestsPerDay) || 0);
  const perMonth = Math.max(0, Number(requestsPerMonth) || 0);
  const fx = Math.max(0, Number(usdToBrl) || 0);

  const inputCost = (inTok / 1_000_000) * inPrice;
  const outputCost = (outTok / 1_000_000) * outPrice;
  const perRequest = inputCost + outputCost;
  const totalRequests = req;
  const daily = perDay > 0 ? perRequest * perDay : perRequest * totalRequests;
  const monthly = perMonth > 0 ? perRequest * perMonth : daily * 30;
  const yearly = monthly * 12;

  return {
    perRequestUsd: perRequest,
    inputCostUsd: inputCost,
    outputCostUsd: outputCost,
    totalRequestsUsd: perRequest * totalRequests,
    dailyUsd: daily,
    monthlyUsd: monthly,
    yearlyUsd: yearly,
    perRequestBrl: fx ? perRequest * fx : null,
    dailyBrl: fx ? daily * fx : null,
    monthlyBrl: fx ? monthly * fx : null,
    yearlyBrl: fx ? yearly * fx : null,
    inputShare: perRequest ? inputCost / perRequest : 0,
    outputShare: perRequest ? outputCost / perRequest : 0
  };
}

export function compareModels(models, base) {
  return models.map((model) => ({
    id: model.id,
    name: model.name,
    ...estimateLlmCost({
      ...base,
      inputPerMillion: model.inputPerMillion,
      outputPerMillion: model.outputPerMillion
    })
  }));
}
