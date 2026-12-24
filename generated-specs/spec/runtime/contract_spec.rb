# frozen_string_literal: true

# The runtime contract (app/runtime/contract.rb): field rules, roles and money, without a database.
RSpec.describe Contract do
  op = { "fields" => [
    { "name" => "amount", "rules" => %w[required money unsigned] },
    { "name" => "currency", "rules" => %w[required currency] },
    { "name" => "email", "rules" => ["email"] },
    { "name" => "id", "rules" => ["uuid"] },
    { "name" => "count", "rules" => ["integer", "min 1", "max 10"] },
    { "name" => "kind", "rules" => ["enum a,b"] },
    { "name" => "on", "rules" => ["date"] }
  ], "roles" => ["teller"], "permissions" => ["transfers:write"] }
  rules_of = ->(payload) { described_class.field_errors(op, payload).map { |e| "#{e["field"]}:#{e["rule"]}" }.sort }

  it "has no errors for a valid payload" do
    expect(described_class.field_errors(op, { "amount" => "1250.50", "currency" => "USD", "email" => "a@b.co",
                                              "id" => "00000000-0000-4000-8000-000000000001", "count" => 3, "kind" => "a", "on" => "2026-01-15" })).to eq([])
  end

  it "lists every broken field" do
    expect(rules_of.call({ "currency" => "usd", "email" => "x", "id" => "1", "count" => 0, "kind" => "c", "on" => "2026-02-30" }))
      .to eq(%w[amount:required count:min currency:currency email:email id:uuid kind:enum on:date])
    expect(rules_of.call({ "amount" => "-5.00", "currency" => "USD" })).to eq(%w[amount:unsigned])
    expect(rules_of.call({ "amount" => "10.5", "currency" => "JPY", "count" => 2.5 })).to eq(%w[amount:money count:integer])
    expect(rules_of.call({ "amount" => 10, "currency" => "USD", "count" => true })).to eq(%w[amount:money count:integer count:min])
    expect(described_class.field_errors(op, { "currency" => "USD" }).first["message"]).to eq("amount is required")
  end

  it "checks roles and permissions" do
    expect { described_class.authorize(op, { roles: ["teller"], permissions: ["transfers:write"] }, "T.x") }.not_to raise_error
    expect { described_class.authorize(op, { roles: ["customer"], permissions: ["transfers:write"] }, "T.x") }.to raise_error(ForbiddenError, /role teller/)
    expect { described_class.authorize(op, { roles: ["teller"] }, "T.x") }.to raise_error(ForbiddenError, /permission transfers:write/)
  end

  it "knows the commands of the contract" do
    described_class::CONTRACTS["ContractTest"] = { "commands" => { "pay" => op } }
    expect { described_class.check_command("ContractTest", "pay", { "amount" => "1.00", "currency" => "USD" }) }.not_to raise_error
    expect { described_class.check_command("ContractTest", "pay", { "currency" => "USD" }) }.to raise_error(PayloadValidationError) { |e|
      expect(e.errors).to eq([{ "field" => "amount", "rule" => "required", "message" => "amount is required" }])
      expect(e).to be_a(DomainValidationError)
    }
    expect { described_class.check_command("NoSuchAggregate", "x", {}) }.to raise_error(UnknownCommandError)
  end

  it "reads money exactly with the currency scale" do
    expect(described_class.money("1250.5", "USD")).to eq(BigDecimal("1250.50"))
    expect(described_class.money_text("1250.5", "USD")).to eq("1250.50")
    expect(described_class.money_text("1250", "JPY")).to eq("1250")
    expect { described_class.money("10.5", "JPY") }.to raise_error(DomainValidationError)
    expect { described_class.money("ten", "USD") }.to raise_error(DomainValidationError)
  end
end
