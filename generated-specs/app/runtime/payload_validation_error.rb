# frozen_string_literal: true

# Every field of the payload that breaks a rule (422): [{ "field", "rule", "message" }].
class PayloadValidationError < DomainValidationError
  attr_reader :errors

  def initialize(errors)
    @errors = errors
    super(errors.map { |e| e["message"] }.join("; "))
  end
end
